<?php
declare(strict_types=1);

if (!in_array($_SERVER['REQUEST_METHOD'], ['GET', 'HEAD'], true)) fail(405);
$path = rawurldecode($path);
if (!preg_match('~^(images|uploads)/[^/\\\\\x00]+\.(jpe?g|png|gif|webp|svg|avif|ico)$~iD', $path, $match)) fail();
$file = __DIR__.'/'.$path;
if (!is_file($file)) fail();
$src = '/'.$path;

function publishedImage(string $src): bool {
    global $db, $schema;
    if (in_array($src, ['/images/file.svg', '/images/main.jpg'], true)) return true;
    $sections = decode($db->query('SELECT payload FROM club_settings WHERE id=1')->fetchColumn());
    foreach ($sections as $section) {
        if ($section['enabled'] !== true) continue;
        $id = $section['id'];
        if ($id === 'about' && $src === '/images/about_1.jpg') return true;
        if ($id === 'join' && $src === '/images/join-bg.jpg') return true;
        $slug = $id === 'training' ? 'trainings' : $id;
        if (!isset($schema[$slug]) || $slug === 'calendar') continue;
        foreach ($db->query("SELECT payload FROM club_$slug") as $row) {
            $item = decode($row['payload']);
            if (($item['image'] ?? null) === $src) return true;
            foreach ($item['gallery'] ?? [] as $photo) {
                if ((is_string($photo) ? $photo : ($photo['src'] ?? null)) === $src) return true;
            }
            foreach ($item['body'] ?? [] as $block) {
                if (($block['type'] ?? null) === 'image' && ($block['content'] ?? null) === $src) return true;
            }
        }
    }
    return false;
}

if (!publishedImage($src)) {
    if (empty($_COOKIE['club_session'])) fail();
    session_name('club_session');
    session_start(['use_strict_mode'=>1, 'read_and_close'=>true]);
    if (!isset($_SESSION['username'])) fail();
}
$ext = strtolower($match[2]);
$type = ['jpg'=>'jpeg', 'svg'=>'svg+xml', 'ico'=>'x-icon'][$ext] ?? $ext;
header('Content-Type: image/'.$type);
header("Content-Security-Policy: default-src 'none'; style-src 'unsafe-inline'; sandbox");
header('Cache-Control: private, no-store');
if ($_SERVER['REQUEST_METHOD'] === 'GET') readfile($file);
