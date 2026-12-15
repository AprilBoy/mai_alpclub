<?php
declare(strict_types=1);

function respond(array $result = ['ok'=>true]): never {
    header('Content-Type: application/json');
    exit(json_encode($result, JSON_THROW_ON_ERROR));
}

function body(): array {
    try {
        $value = decode(file_get_contents('php://input'));
    } catch (JsonException) {
        fail(400);
    }
    if (!is_array($value)) fail(400);
    return $value;
}

function cleanupNewsPhotos(PDO $db, array $schema, string $payload): void {
    // Timeweb uploads and photos imported from the Next.js uploader only.
    $paths = [];
    foreach (decode($payload)['gallery'] ?? [] as $src) {
        if (is_string($src) && preg_match('~^/(?:uploads/[a-f0-9]{32}\.(?:jpg|png|gif|webp)|images/[0-9]{13}-[a-zA-Z0-9._-]+\.(?:jpe?g|png|gif|webp|svg))$~iD', $src)) {
            $paths[$src] = true;
        }
    }
    if (!$paths) return;
    foreach (array_keys($schema) as $slug) {
        // Check all stored content including hidden sections, nested galleries and HTML.
        foreach ($db->query("SELECT payload FROM club_$slug") as $row) {
            $text = rawurldecode(json_encode(decode($row['payload']), JSON_UNESCAPED_SLASHES | JSON_THROW_ON_ERROR));
            foreach ($paths as $src => $_) {
                if (str_contains($text, $src)) unset($paths[$src]);
            }
            if (!$paths) return;
        }
    }
    foreach ($paths as $src => $_) {
        $file = __DIR__ . $src;
        if (!is_link($file) && is_file($file) && !unlink($file)) {
            error_log("Alpclub: could not delete news photo $src");
        }
    }
}

$method = $_SERVER['REQUEST_METHOD'];
if (($_SERVER['HTTP_ORIGIN'] ?? '') !== 'https://new.alpclb.ru') fail(403);
if ($page === 'auth') {
    if ($method === 'DELETE') {
        session_destroy();
        respond();
    }
    if ($method !== 'POST') fail(405);
    $input = body();
    $username = $input['username'] ?? null;
    $password = $input['password'] ?? null;
    if (!is_string($username) || !is_string($password)) fail(400);
    $query = $db->prepare('SELECT password_hash FROM club_admins WHERE username=?');
    $query->execute([$username]);
    if (!password_verify($password, (string)$query->fetchColumn())) fail(401);
    session_regenerate_id(true);
    $_SESSION['username'] = $username;
    respond();
}
if (!isset($_SESSION['username'])) fail(401);
if ($page === 'upload' && $method === 'POST') {
    $file = $_FILES['file'] ?? null;
    if (!$file || $file['error'] !== UPLOAD_ERR_OK || $file['size'] > 8388608) fail(400);
    $info = @getimagesize($file['tmp_name']);
    $ext = [IMAGETYPE_JPEG=>'jpg', IMAGETYPE_PNG=>'png', IMAGETYPE_WEBP=>'webp', IMAGETYPE_GIF=>'gif'][$info[2] ?? 0] ?? null;
    if (!$ext) fail(400);
    $path = '/uploads/' . bin2hex(random_bytes(16)) . '.' . $ext;
    if (!move_uploaded_file($file['tmp_name'], __DIR__.$path)) fail(500);
    respond(['path'=>$path]);
}
if ($page === 'settings' && $method === 'PUT') {
    $items = body();
    $remaining = array_column($defaults, 'enabled', 'id');
    $sections = [];
    foreach ($items as $item) {
        $key = $item['id'] ?? null;
        if (!is_string($key) || !isset($remaining[$key]) || !is_bool($item['enabled'] ?? null)) fail(400);
        unset($remaining[$key]);
        $section = ['id'=>$key, 'enabled'=>$item['enabled']];
        if ($key === 'contacts') {
            if (array_key_exists('showForm', $item) && !is_bool($item['showForm'])) fail(400);
            $section['showForm'] = $item['showForm'] ?? false;
        }
        $sections[] = $section;
    }
    if ($remaining) fail(400);
    $db->prepare('UPDATE club_settings SET payload=? WHERE id=1')->execute([json_encode($sections, JSON_THROW_ON_ERROR)]);
    respond();
}
if (!isset($schema[$page]) || $id === 'new') fail();
// Serialize collection writes through the reference check and file removal.
// PHP releases the lock when the request ends.
$writeLock = fopen(__FILE__, 'r');
if (!$writeLock || !flock($writeLock, LOCK_EX)) fail(503);
if ($method === 'DELETE' && $id !== null) {
    if ($page === 'news') {
        $photoQuery = $db->prepare('SELECT payload FROM club_news WHERE id=?');
        $photoQuery->execute([$id]);
        $payload = $photoQuery->fetchColumn();
        if ($payload === false) fail();
    }
    $query = $db->prepare("DELETE FROM club_$page WHERE id=?");
    $query->execute([$id]);
    if (!$query->rowCount()) fail();
    if ($page === 'news') {
        // The DELETE has committed. If verification fails, keep the files.
        try {
            cleanupNewsPhotos($db, $schema, $payload);
        } catch (Throwable $e) {
            error_log('Alpclub: news photo cleanup failed: ' . $e->getMessage());
        }
    }
    respond();
}
if ($id === null ? $method !== 'POST' : $method !== 'PUT') fail(405);
$input = body();
$record = [];
foreach ($schema[$page] as $field) {
    $key = $field['key'];
    if ($key === 'id') continue;
    $value = $input[$key] ?? ($field['array'] ? [] : '');
    if ($field['array'] ? !is_array($value) || !array_is_list($value) : !is_string($value)) fail(400);
    $record[$key] = $value;
}
$json = json_encode($record, JSON_THROW_ON_ERROR);
if ($id === null) {
    if ($page === 'calendar') {
        $id = $input['id'] ?? '';
        if (!is_string($id) || $id === 'new' || !preg_match('/^[a-zA-Z0-9_-]{1,191}$/D', $id)) fail(400);
    }
    try {
        $db->prepare("INSERT INTO club_$page (id, payload) VALUES (?, ?)")->execute([$id, $json]);
    } catch (PDOException $e) {
        if ($e->getCode() === '23000') fail(409);
        throw $e;
    }
    $id ??= $db->lastInsertId();
} else {
    records($page, $id);
    $db->prepare("UPDATE club_$page SET payload=? WHERE id=?")->execute([$json, $id]);
}
respond(['id'=>$id]);
