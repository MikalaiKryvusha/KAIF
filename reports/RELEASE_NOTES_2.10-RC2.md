# KAIF 2.10-rc2 — Confronted KAIF

Второй кандидат для полевой проверки Codex в VS Code на Windows. Кандидат подготовлен по результатам обновления KUMM с 2.9 до RC1. Стабильная версия в GitHub Releases — 2.9.

Адресная проверка распакованного кандидата прошла. На момент публикации полный полигон и итоговый системный суд ещё выполняются. В самом репозитории KAIF подсказка хука может указать `.kaif/hooks/` вместо `framework/hooks/`. На проверенной полевой распаковке этот случай не воспроизвёлся.

Если после срочной эстафеты изменился путь заметки направления, подсказка может назвать новый путь. Для закрытия переданного долга используйте прежний путь из `pending` или `STATUS.md`.

## Что изменилось после RC1

- Обновление переносит обычные файлы навыков из `.claude/skills/` и оставляет сторонние junction на прежних местах. Они больше не вызывают `EISDIR` на загрузочном маршруте. [#209](https://github.com/MikalaiKryvusha/KAIF/issues/209)
- Инструкция диагностики Codex на Windows проверяет регистр буквы диска при расхождении статуса доверия. Живая проверка ведётся командой `--alive`. [#211](https://github.com/MikalaiKryvusha/KAIF/issues/211)
- После коммита агент проверяет полный `git status`, включая `??`, и сообщает, если в дереве остаются исходные файлы владельца. [#212](https://github.com/MikalaiKryvusha/KAIF/issues/212)
- `/resume` читает девять документов ядра и показывает указатель рабочих направлений. Внутреннюю карту и подробные справки агент открывает по задаче. На одной копии KUMM оценка входа снизилась со 130 до 117 тыс. токенов. [#213](https://github.com/MikalaiKryvusha/KAIF/issues/213)
- Для зарегистрированных направлений Codex и Claude Code проверяют чтение заметки до операции и запись найденного перед сдачей. Карты ведут к тем же заметкам, которые получит следующий чат. Проект выбирает пути и операции. [#214](https://github.com/MikalaiKryvusha/KAIF/issues/214)

## SHA-256

- `KAIF-CORE.mjs` — 079abf1a039f50af8dd7c0aa23f7bd90d668b8d3923dd48c2082f6468cf087eb
- `KAIF-CORE-BUNDLE.md` — 6ad362cc98e7c73718a5989ad7f21e32d8063514bc1942e81daf36960839f9fb

## Команда для чата KCCP

> Обнови KCCP с KAIF 2.9 до 2.10-rc2. Используй `https://raw.githubusercontent.com/MikalaiKryvusha/KAIF/v2.10-rc2/dist` как источник. Проверь в `kaif-manifest.json`, что версия `2.10-rc2`, и сверь SHA-256 ядра и бандла. Сделай репетицию на копии, затем выполни `kaif-update` с теми же артефактами и квитанцией репетиции. Сохрани исходные адаптации и файлы проекта. После `update-verify` проверь новый вход Codex, выполненный `--alive` и `git status --porcelain=v1 --untracked-files=all` после коммита. Верни полевой отчёт с версией, хешами, результатами и воспроизводимыми замечаниями.

Для общего порядка работы используйте [инструкцию RC1](RELEASE_NOTES_2.10-RC1.md) с закреплённым выше источником RC2. Финальная 2.10 будет новее RC1 и RC2.

Если активная копия навыков клиента ведёт через ссылку владельца, `check` назовёт её. KAIF переносит доступные локальные правила в новый канон, а содержимое связанной копии остаётся под управлением её владельца. Чтобы клиент получил новую копию, согласуйте обновление цели ссылки или используйте локальное зеркало и выполните `sync`.

## English

This candidate processes regular legacy skill files while preserving third-party junctions, documents Windows drive-letter case in Codex hook trust diagnostics, and adds a full Git worktree check after the task commit. A compact `/resume` loads the core and lists work areas. For registered areas, the hooks require current notes before running a matching operation and a knowledge check before normal handoff. Use the pinned RC2 source for rehearsal and deployment. Record artifact hashes, the verification result, the next Codex session's actual hook activity and the Git status at handoff.
