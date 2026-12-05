<!-- Each prose paragraph occupies one line for GitHub Releases. -->

<a name="english"></a>

## English · [Русский](#русский)

<p align="center">
  <img src="https://raw.githubusercontent.com/MikalaiKryvusha/KAIF/main/assets/kaif-2.10-release-en.webp" alt="KAIF 2.10 — Confronted KAIF" width="840">
</p>

**KAIF 2.10 — Confronted KAIF** focuses on Codex in VS Code on Windows. The installer and updater register project hooks. In a fresh trusted chat, `$resume` reads the project rules and picks up the work from the previous handover.

### What changed

**Context and handover.** Codex uses the current chat's measured window. The first 75 % ends automatic rereading for that thread. At 80 % the agent finishes the current piece, at 85 % it starts a soft close, at 90 % it expedites the handover, and at 95 % it moves to an urgent close. The handover carries outstanding checks into the next chat. With the project hooks approved, KAIF limits tool use during closure and intercepts native automatic compaction requests. A request before handover is recorded as a context-control incident.

**Knowledge by work area.** `$resume` reads the core and lists registered work areas. The agent follows the project maps to the notes for its task, reads them before the corresponding operation, and records verified findings in the same notes.

**Updates and local rules.** KAIF applies compatible changes. A real conflict with local behavior goes into one review that explains the local rule, the incoming rule, and the visible consequences of each choice. The owner chooses which rule to keep. Final verification waits while any marked conflict remains open.

**Skills and verification.** The canonical skills move to `.kaif/skills-canonical/`. The update carries local skill edits into that directory, preserves third-party directory links, and keeps the inventory of system copies after cleanup. Strict code review checks a change in the context of the whole project when you enable it. The final worktree check includes untracked paths.

**Owner reviews and tests.** Review pages keep decisions for same-name documents separate, display images in questions, and use the project's voice settings. Test reports distinguish functional runs from supporting checks and require a passing positive smoke case before a feature is called tested.

### Verification and limits

The release checks cover installation, updates, and the Codex handover route on Windows. In a trusted Codex CLI test, KAIF intercepted a native automatic compaction request. The transcript recorded an interrupted turn and zero compaction events. The migration from 2.9 retained all 194 mirror entries after cleanup. A missing mirror made the checker fail. [Verification record](https://github.com/MikalaiKryvusha/KAIF/blob/main/testcases/reports/2026-12-05_kaif-2.10-polish.md)

Kimi Code support is WIP and development is paused. A long Kimi chat can compact before its handover is complete. Open the next VS Code chat yourself, then run `$resume`.

### Installation and updating

Follow the [installation guide](https://github.com/MikalaiKryvusha/KAIF#2-installation) or tell the agent in an existing project to update KAIF to the latest stable release. Approve the project hooks in Codex Settings, open a fresh chat, and check that it receives a hook event. [Updating an existing project](https://github.com/MikalaiKryvusha/KAIF#6-updating-forking-removing)

---

<a name="русский"></a>

## Русский · [English](#english)

<p align="center">
  <img src="https://raw.githubusercontent.com/MikalaiKryvusha/KAIF/main/assets/kaif-2.10-release-ru.webp" alt="KAIF 2.10 — Confronted KAIF" width="840">
</p>

**KAIF 2.10 — Confronted KAIF** рассчитан прежде всего на Codex в VS Code на Windows. Установка и обновление регистрируют проектные хуки. В новом доверенном чате команда `$resume` загружает правила проекта и возвращает агенту эстафету прошлого чата.

### Что изменилось

**Окно контекста и эстафета.** Codex берёт показания из журнала текущего чата. При первом достижении 75 % агент прекращает автоматическое перечитывание. На 80 % он заканчивает текущий участок, на 85 % начинает мягкое закрытие, на 90 % ускоряет эстафету, на 95 % переходит к срочному закрытию. Эстафета передаёт оставшиеся проверки следующему чату. Одобренные проектные хуки ограничивают инструменты во время закрытия и останавливают запрос Codex на автосжатие. Если запрос пришёл до эстафеты, KAIF фиксирует сбой контроля окна.

**Знания по направлениям.** Команда `$resume` читает ядро и перечисляет зарегистрированные направления. По картам проекта агент находит заметку по текущей задаче, читает её перед соответствующей операцией и записывает туда подтверждённые находки.

**Обновление и местные правила.** KAIF применяет совместимые изменения. Если новое правило расходится с тем, как проект работает сейчас, агент собирает все такие места в одно согласование. Он показывает местное правило, предложение выпуска и последствия каждого выбора. Решение принимает владелец. Итоговая проверка ждёт, пока отмеченные конфликты будут разрешены.

**Навыки и ревью.** Канонические навыки переезжают в `.kaif/skills-canonical/`. Обновление переносит местные правки навыков, сохраняет сторонние ссылки на каталоги и оставляет реестр копий после очистки. В режиме строгого ревью независимый проверяющий рассматривает изменение в контексте всего проекта. После коммита агент проверяет рабочее дерево с учётом неотслеживаемых файлов.

**Согласования и тесты.** Страницы согласований хранят отдельные решения для одноимённых документов, показывают изображения в вопросах и используют голос, заданный в проекте. Отчёт выделяет функциональный прогон, а приёмка требует, чтобы главный пользовательский сценарий прошёл.

### Проверка и границы поддержки

Проверки выпуска охватывают установку, обновление и маршрут эстафеты Codex на Windows. В доверенном треде Codex CLI хук перехватил собственный запрос клиента на автосжатие. Журнал записал прерванный ход и ноль событий сжатия. При обновлении с 2.9 после очистки сохранились все 194 зеркала. Удаление одного вызвало ошибку с указанием пути. [Отчёт о проверке](https://github.com/MikalaiKryvusha/KAIF/blob/main/testcases/reports/2026-12-05_kaif-2.10-polish.md)

Адаптер Kimi Code находится в состоянии WIP, работа над ним приостановлена. Длинный чат Kimi может сжаться до передачи эстафеты. Новый чат VS Code откройте сами, затем вызовите `$resume`.

### Установка и обновление

Выполните шаги [руководства по установке](https://github.com/MikalaiKryvusha/KAIF#2-установка). В существующем проекте скажите агенту обновить KAIF до последней стабильной версии. Одобрите хуки проекта в настройках Codex, откройте новый чат и проверьте, что он получает события. [Обновление существующего проекта](https://github.com/MikalaiKryvusha/KAIF#6-обновление-форк-удаление)
