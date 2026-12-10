<!-- Each prose paragraph occupies one line for GitHub Releases. -->

<!-- Codename: Oriented KAIF · owner · chat · 2026-12-10 20:14 +03:00. -->

<a name="english"></a>

## English · [Русский](#русский)

<p align="center">
  <img src="https://raw.githubusercontent.com/MikalaiKryvusha/KAIF/c3dd726ce91778e6eb00eb2cf5f09203a3798b1b/assets/kaif-2.11-release-en.webp" alt="KAIF 2.11 — Oriented KAIF" width="840">
</p>

**KAIF 2.11 — Oriented KAIF** tunes the workflow for Codex, simplifies autonomous work and adds skills for consolidating project knowledge and writing polished Russian.

### What changed

**Codex.** Testing reminders reach the agent in developer context. An unfinished test remains recorded after the turn ends and can be brought forward in the next active turn. The installer supplies Sol, high reasoning effort and one concurrent subagent as project defaults. Existing project choices are preserved.

**Autonomous work and context.** Use one procedure for the approved queue or a timed run. The older day, night and guarded commands open compatible variants of that procedure. The watchdog remains available for external recovery. In Claude Code the hourly refresh timer falls silent after the first measured 75%. A project can assign closure decisions to its own monitor.

**New skills.** `$sleep-project-consolidation` reviews accumulated work and returns one report. The agent applies individual changes after approval. `$russian-writing` reads rules and a writing guide from the installed copy when a user requests polished Russian.

**Voice calls.** The primary workspace introduces itself by the project's spoken name. Named workspaces introduce themselves by their session names. The agent passes the request and KAIF adds the greeting.

**Field fixes.** Cancel `resume` after a dash or name it explicitly on the next nonblank line. A newly configured harness can clear an older generic test debt when its run matches. A clean installation records the final checkpoint before running the verifier. On updates from a legacy skill directory, the new core points the agent to `sync` before the manifest check. The update task then lists skills by name, and localized skill comparisons remain available for review.

**Reissued build.** A stale installed script no longer clears test debt when Node flags precede the file ([#231](https://github.com/MikalaiKryvusha/KAIF/issues/231)). Codex starts handover when an interactive turn ends at the logical cut ([#233](https://github.com/MikalaiKryvusha/KAIF/issues/233)). A fresh owner instruction can finish in its turn, with the handover still pending ([#234](https://github.com/MikalaiKryvusha/KAIF/issues/234)).

### Installation and updating

Follow the [installation guide](https://github.com/MikalaiKryvusha/KAIF#2-installation) or [update an existing project](https://github.com/MikalaiKryvusha/KAIF#6-updating-forking-removing). If you have local edits to the older loop skills, review the update diff and carry the applicable rules into your project policy.

Already on 2.11? Run the installation guide’s bootstrap loader again. It applies the revised build as an update and preserves local edits for review. The `update` command compares version numbers and reports that 2.11 is already current.

### Verification and limits

The verification uses Windows with Codex, clean installations and updates from 2.9, 2.10 and 2.11 RC2. Claude Code closure was checked through installed hook commands. The new skills were discovered by the client and exercised in local pilots. Implicit model selection of the Russian writing skill and an overnight run after a real connection loss remain outside those pilots. Kimi Code remains WIP.

---

<a name="русский"></a>

## Русский · [English](#english)

<p align="center">
  <img src="https://raw.githubusercontent.com/MikalaiKryvusha/KAIF/c3dd726ce91778e6eb00eb2cf5f09203a3798b1b/assets/kaif-2.11-release-ru.webp" alt="KAIF 2.11 — Oriented KAIF" width="840">
</p>

**KAIF 2.11 — Oriented KAIF** доводит работу под Codex, упрощает автономные циклы и добавляет навыки консолидации знаний и чистого русского языка.

### Что изменилось

**Codex.** Напоминание о тесте получает агент в контексте разработчика. Запись об обязательной проверке сохраняется после завершения хода и доступна для напоминания в следующем активном ходе. Установщик задаёт Sol, высокий уровень рассуждения и один дочерний поток. Явные настройки проекта сохраняются.

**Автономная работа и окно.** У очереди и работы до срока общий порядок выполнения. Прежние дневная, ночная и защищённая команды открывают соответствующие режимы. Внешний сторож доступен для восстановления после обрыва. В Claude Code таймер освежения молчит после первого измеренного достижения 75%. Проект может передать управление закрытием своему монитору.

**Новые навыки.** `$sleep-project-consolidation` разбирает накопленную работу и даёт один отчёт. Агент применяет отдельные изменения после согласования. Когда пользователь просит красивый русский язык, `$russian-writing` читает ядро и методичку из установленной копии.

**Голосовой вызов.** Из основной копии агент представляется именем проекта, из именованного рабочего места — именем сеанса. Агент передаёт просьбу, а KAIF добавляет обращение и представление.

**Полевые исправления.** Команду `resume` можно отменить после тире или явно назвать её в первой непустой строке ниже. Прогон нового харнесса гасит старый тестовый долг по совпавшим файлам. При чистой установке агент записывает последнюю контрольную точку до запуска финальной проверки. При обновлении со старого расположения навыков новое ядро подсказывает `sync` перед сверкой манифеста. Задание показывает изменения по именам навыков и оставляет переводы на содержательное ревью.

**Исправления повторной сборки.** Флаги Node перед именем скрипта больше не позволяют устаревшей установленной копии погасить тестовый долг ([#231](https://github.com/MikalaiKryvusha/KAIF/issues/231)). В обычном интерактивном чате Codex начинает эстафету, если ход завершается в точке логического среза ([#233](https://github.com/MikalaiKryvusha/KAIF/issues/233)). Новое поручение владельца можно выполнить в том же ходе, а начатая эстафета сохраняется ([#234](https://github.com/MikalaiKryvusha/KAIF/issues/234)).

### Установка и обновление

Следуйте [руководству по установке](https://github.com/MikalaiKryvusha/KAIF#2-установка) или [обновите существующий проект](https://github.com/MikalaiKryvusha/KAIF#6-обновление-форк-удаление). Если в прежних навыках циклов есть местные правки, проверьте задание обновления и перенесите свои правила в политику проекта.

Если у вас уже 2.11, повторно запустите загрузчик из руководства по установке. Он применит исправленную сборку как обновление и сохранит местные правки для сверки. Команда `update` сравнивает номера версий и сообщает, что 2.11 уже актуальна.

### Проверка и границы поддержки

Проверки включают работу Codex на Windows, чистые установки и обновления с 2.9, 2.10 и 2.11 RC2. Закрытие Claude Code проверялось через установленные команды хуков. Клиент обнаружил новые навыки, их сценарии прошли локальные пробы. Автоматический выбор навыка русского языка реальной моделью и ночной прогон с реальным обрывом связи остаются за пределами этих проб. Адаптер Kimi Code находится в состоянии WIP.
