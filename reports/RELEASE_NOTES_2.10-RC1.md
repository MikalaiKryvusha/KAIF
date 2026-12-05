# KAIF 2.10-rc1 — Confronted KAIF

Первый кандидат для полевой проверки Codex в VS Code на Windows. Кандидаты доступны по Git-тегам. В GitHub Releases остаются стабильные версии. Стабильный релиз — 2.9. Цель RC1 — проверить обновление уже заполненного проекта и получить отчёт до следующего кандидата.

## Обновление с 2.9

**Готовая команда владельца для чата проекта**

> Обнови этот проект до KAIF 2.10-rc1. Используй `https://raw.githubusercontent.com/MikalaiKryvusha/KAIF/v2.10-rc1/dist` как источник. Сначала прочитай kaif-manifest.json: поле version должно быть 2.10-rc1. Выполни процедуру kaif-update с репетицией на копии и тем же источником при обновлении проекта. Сохрани мои адаптации и другие агентские системы. После update-verify прочитай установленную версию, проверь вход Codex и подготовь полевой отчёт с тегом, SHA-256, результатами и воспроизводимыми проблемами.

Выполните обычную процедуру KAIF для обновления проекта, включая репетицию на копии. Укажите один и тот же источник для репетиции и рабочего прогона.

```powershell
node .kaif/kaif-core.mjs update --source https://raw.githubusercontent.com/MikalaiKryvusha/KAIF/v2.10-rc1/dist
```

Для рабочего прогона передайте квитанцию репетиции через `--rehearsal <путь-к-копии>/.kaif/last-update.json`. Выполните пункты `KAIF_UPDATE_TASK.md`. Команда `wire-hooks --codex` подключает проектные хуки. Если задание записало ядро 2.9, подключение выполнит новое ядро на `checkpoint recheck`. После подключения просмотрите проектные регистрации в Settings → Hooks и проверьте `node .kaif/hooks/context-window.mjs --alive` в новом чате.

## Что проверить

- После обновления `node .kaif/kaif-core.mjs version` показывает `2.10-rc1`. Проект сохраняет правила владельца, локализацию, рабочий STATUS и существующие обработчики.
- Codex обнаруживает навыки проекта. Новый `$strict-code-review` включает независимые раунды по явному запросу на этот чат. Команда отключения возвращает обычную периодичность суда.
- Монитор читает эффективное окно текущего чата. Пороги 75%, 80%, 85%, 90% и 95% соответствуют предупреждению, логическому срезу, мягкому, ускоренному мягкому и принудительному закрытию. Живую передачу до автосжатия предстоит подтвердить в поле.

## Полевой отчёт

В отчёте обновления укажите исходную версию, тег кандидата, SHA-256 бандла, результат `check` и `update-verify`, а также что произошло при первом входе в новый чат Codex. Для отклонений приложите воспроизведение и фактический результат. Отдельно укажите замечания, которые существовали до обновления.

## English

This prerelease targets a real, populated Windows project using Codex in VS Code. Use the pinned update source above for both rehearsal and deployment. The release includes 38 skills, project hook wiring for installation and update, per-thread context monitoring and opt-in strict code review. Report the installed candidate, preserved project customizations and actual hook events. Field findings will inform RC2 and the final 2.10 release.
