# Поиск GIF

Введите «рыжая лиса» и нажмите Enter. В каталоге появится GIF. Для «жираф» поиск вернет пустую выдачу. В браузере с поддержкой диктовки поиск запускается по завершенной фразе.

## Запуск из GitHub Releases

Скачайте из одного выпуска файл compose.yaml и архив gif-linux-amd64.tar.gz или gif-linux-arm64.tar.gz для архитектуры вашего Docker. Архитектуру покажет команда `docker version --format '{{.Server.Arch}}'`.

```bash
arch=$(docker version --format '{{.Server.Arch}}')
docker load -i "gif-linux-$arch.tar.gz"
docker compose up -d --no-build --pull never
```

Откройте http://localhost:8080 и http://localhost:8080/docs. Остановка из той же папки: `docker compose down`.

При доступе к пакетам GHCR можно скачать compose.registry.yaml и выполнить `docker compose -f compose.registry.yaml up -d --no-build`. Ссылки на образы закреплены по digest. Для живого поиска добавьте compose.live.yaml и свой файл gif-api-key.txt, затем выполните `docker compose -f compose.yaml -f compose.live.yaml up -d --no-build --pull never` после загрузки архива. Каталог работает без ключа.