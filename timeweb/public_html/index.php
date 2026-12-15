<?php
declare(strict_types=1);

ini_set('display_errors', '0');
header("Content-Security-Policy: script-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'");
header('X-Content-Type-Options: nosniff');
header('Cache-Control: no-store');
set_exception_handler(function (Throwable $e) {
    error_log('Alpclub: ' . $e->getMessage());
    fail(503);
});

function fail(int $code = 404): never {
    http_response_code($code);
    header('Content-Type: text/plain; charset=utf-8');
    exit($code === 404 ? 'Страница не найдена' : 'Запрос не выполнен');
}

function decode(string $json): mixed {
    return json_decode($json, true, 512, JSON_THROW_ON_ERROR);
}

function newsFeed(?string $date = null, ?int $id = null): array {
    global $db;
    $size = 5;
    $dateField = "JSON_UNQUOTE(JSON_EXTRACT(payload, '$.date'))";
    $where = $date === null ? '' : "WHERE $dateField < ? OR ($dateField = ? AND id > ?)";
    $query = $db->prepare("SELECT id, payload FROM club_news $where ORDER BY $dateField DESC, id ASC LIMIT " . ($size + 1));
    $query->execute($date === null ? [] : [$date, $date, $id]);
    $items = [];
    foreach ($query as $row) {
        $record = decode($row['payload']);
        $items[] = ['id' => (int)$row['id']] + array_intersect_key($record, array_flip(['date', 'tag', 'title', 'text']));
    }
    return ['items' => array_slice($items, 0, $size), 'hasMore' => count($items) > $size];
}

function records(string $slug, ?string $key = null): array {
    global $db, $schema, $admin, $enabled;
    if (!isset($schema[$slug])) fail();
    $query = $db->prepare("SELECT id, payload FROM club_$slug " . ($key === null ? 'ORDER BY id' : 'WHERE id=?'));
    $query->execute($key === null ? [] : [$key]);
    $rows = [];
    foreach ($query as $row) {
        $record = decode($row['payload']);
        if (!$admin && ($slug === 'news' || $slug === 'calendar')) {
            $href = $record['eventHref'] ?? $record['href'] ?? '';
            if (preg_match('~^/(events|team|news|trainings|stories)(?:[/?#]|$)~', $href, $match)) {
                $target = $match[1] === 'trainings' ? 'training' : $match[1];
                if (!($enabled[$target] ?? false)) unset($record['href'], $record['eventHref'], $record['eventLabel']);
            }
        }
        $rows[] = ['id' => $slug === 'calendar' ? $row['id'] : (int)$row['id']] + $record;
    }
    if ($key !== null && !$rows) fail();
    if ($slug === 'news') usort($rows, fn($a, $b) => $b['date'] <=> $a['date']);
    if ($slug === 'calendar') usort($rows, fn($a, $b) => $a['start'] <=> $b['start']);
    return $rows;
}

$dir = dirname(__DIR__) . '/private';
if (!is_file("$dir/config.php")) fail(503);
$config = require "$dir/config.php";
$db = new PDO($config['dsn'], $config['user'], $config['password'], [PDO::ATTR_EMULATE_PREPARES => false]);
['schema' => $schema, 'defaults' => $defaults] = decode(file_get_contents("$dir/schema.json"));
$path = trim(explode('?', $_SERVER['REQUEST_URI'], 2)[0], '/');
$api = str_starts_with($path, 'api/admin/');
$admin = $path === 'admin' || str_starts_with($path, 'admin/');
if ($api || $admin) {
    session_name('club_session');
    session_start(['use_strict_mode'=>1, 'cookie_secure'=>1, 'cookie_httponly'=>1, 'cookie_samesite'=>'Lax']);
}
if (str_starts_with($path, 'images/') || str_starts_with($path, 'uploads/')) {
    require "$dir/media.php";
    exit;
}
$parts = $path === 'api/news' ? ['news'] : explode('/', $api ? substr($path, 10) : ($admin ? substr($path, 6) : $path));
$page = $parts[0];
$id = isset($parts[1]) ? rawurldecode($parts[1]) : null;
if (count($parts) > 2 || ($id !== null && (!isset($schema[$page]) ||
    ($id !== 'new' && $page !== 'calendar' && !preg_match('/^[1-9][0-9]*$/D', $id))))) fail();
if ($api) {
    require "$dir/api.php";
    exit;
}
if (!in_array($_SERVER['REQUEST_METHOD'], ['GET', 'HEAD'], true)) fail(405);
$sections = decode($db->query('SELECT payload FROM club_settings WHERE id=1')->fetchColumn());
$enabled = array_column($sections, 'enabled', 'id');
if ($path === 'api/news') {
    if (!($enabled['news'] ?? false)) fail();
    $date = $_GET['date'] ?? null;
    $id = filter_input(INPUT_GET, 'id', FILTER_VALIDATE_INT);
    if (!is_string($date) || !preg_match('/^\d{4}-\d{2}-\d{2}$/D', $date) || !$id || $id < 1) fail(400);
    header('Content-Type: application/json; charset=utf-8');
    exit(json_encode(newsFeed($date, $id), JSON_THROW_ON_ERROR));
}
$sectionId = $page === 'trainings' ? 'training' : $page;
if (!$admin && $page !== '' && ($enabled[$sectionId] ?? false) !== true) fail();
if (!$admin) $sections = array_values(array_filter($sections, fn($section) => $section['enabled'] === true));
$boot = compact('page', 'id', 'sections');
$title = 'Альпклуб МАИ';
if ($admin) {
    if ($page !== 'login' && !isset($_SESSION['username'])) {
        header('Location: /admin/login');
        exit;
    }
    $boot['username'] = $_SESSION['username'] ?? '';
    if ($page === '') {
        foreach ($schema as $slug => $_) {
            $boot['counts'][$slug] = (int)$db->query("SELECT COUNT(*) FROM club_$slug")->fetchColumn();
        }
    } elseif (isset($schema[$page])) {
        $boot['records'] = $id === 'new' ? [] : records($page, $id);
        if ($page === 'news' && $id !== null) {
            $boot['refOptions']['eventHref'] = array_map(fn($e) => [
                'value' => '/events/'.$e['id'], 'label' => $e['title'],
            ], records('events'));
        }
    } elseif (!in_array($page, ['settings','login'], true)) fail();
} elseif ($page === '') {
    foreach ($sections as $section) {
        $slug = $section['id'] === 'training' ? 'trainings' : $section['id'];
        if ($slug === 'news') {
            $boot['data']['newsFeed'] = newsFeed();
            continue;
        }
        if (isset($schema[$slug])) $boot['data'][$slug] = records($slug);
    }
} elseif ($page === 'events' && $id === null) {
    $boot['data'] = ['events'=>records('events')];
    if ($enabled['calendar'] ?? false) $boot['data']['calendar'] = records('calendar');
} else {
    if (!$id || $id === 'new' || $page === 'calendar') fail();
    $item = records($page, $id)[0];
    $boot['id'] = $item['id'];
    $boot['data'][$page] = $page === 'news' ? records('news') : [$item];
    $title = ($item['title'] ?? $item['name']) . ' — ' . $title;
}
$json = json_encode($boot, JSON_HEX_TAG | JSON_UNESCAPED_UNICODE | JSON_THROW_ON_ERROR);
?>
<!doctype html>
<html lang="ru"><head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title><?=htmlspecialchars($title)?></title>
<!-- site-icons -->
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Onest:wght@100..900&display=swap">
<link rel="stylesheet" href="/assets/site.css">
<?php if ($admin): ?><link rel="stylesheet" href="/assets/admin.css"><?php endif ?>
</head><body>
<div id="root"></div>
<script id="page-data" type="application/json"><?=$json?></script>
<script type="module" src="/assets/<?=$admin ? 'admin.js?v=' . filemtime(__DIR__ . '/assets/admin.js') : 'site.js?v=' . filemtime(__DIR__ . '/assets/site.js')?>"></script>
</body></html>
