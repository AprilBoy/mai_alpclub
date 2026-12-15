<?php
if (PHP_SAPI !== 'cli') exit;
$config = require __DIR__ . '/config.php';
$db = new PDO($config['dsn'], $config['user'], $config['password']);
$username = $argv[1] ?? 'admin';
if (!preg_match('/^[a-zA-Z0-9_-]{1,64}$/D', $username)) exit("Некорректный логин\n");
fwrite(STDERR, "Новый пароль (от 12 символов): ");
if (stream_isatty(STDIN)) system('stty -echo');
try {
    $password = rtrim((string) fgets(STDIN), "\r\n");
} finally {
    if (stream_isatty(STDIN)) system('stty echo');
}
if (strlen($password) < 12 || strlen($password) > 72) {
    fwrite(STDERR, "Пароль должен занимать от 12 до 72 байт.\n");
    exit(1);
}
$db->prepare('INSERT INTO club_admins (username, password_hash) VALUES (?, ?)')
   ->execute([$username, password_hash($password, PASSWORD_DEFAULT)]);
echo "Пользователь создан.\n";
