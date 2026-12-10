<!-- Each prose paragraph occupies one line for GitHub Releases. -->

<!-- Codename: Oriented KAIF · owner · chat · 2026-12-10 20:14 +03:00. -->

<a name="english"></a>

## English · [Русский](#русский)

<p align="center">
  <img src="https://raw.githubusercontent.com/MikalaiKryvusha/KAIF/f9bacbe1aeba841d86175acf1cbc2f556620236a/assets/kaif-2.11-release-en.webp" alt="KAIF 2.11 — Oriented KAIF" width="840">
</p>

**KAIF 2.11 — Oriented KAIF** unifies the autonomous workflow, adds two skills, and fixes test accounting and handover between chats.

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
  <img src="https://raw.githubusercontent.com/MikalaiKryvusha/KAIF/f9bacbe1aeba841d86175acf1cbc2f556620236a/assets/kaif-2.11-release-ru.webp" alt="KAIF 2.11 — Oriented KAIF" width="840">
</p>

**KAIF 2.11 — Oriented KAIF** вводит единый порядок автономной работы, добавляет два навыка и исправляет ошибки учёта тестов и передачи работы между чатами.

### Что изменилось

**Учёт тестов и настройки Codex.** KAIF передаёт напоминания о тестах во внутренний контекст агента. Записи о невыполненных проверках сохраняются между ходами. Если проект ещё не задал параметры агента, установщик выбирает Sol, высокий уровень рассуждения и не более одного дочернего потока одновременно.

**Автономная работа.** Для очереди задач и работы до заданного срока действует одна процедура. Дневной, ночной и защищённый режимы запускаются прежними командами. Внешний сторожевой процесс предназначен для восстановления работы после обрыва связи. В Claude Code таймер прекращает напоминания о перечитывании правил, когда впервые занято 75% контекстного окна. Проект может поручить закрытие чата своему монитору.

**Новые навыки.** С помощью `sleep-project-consolidation` агент разбирает накопленные материалы проекта и составляет один отчёт. Предложенные изменения он вносит после согласования. По просьбе написать или отредактировать русский текст агент использует `russian-writing` и обращается к правилам и примерам в установленной копии KAIF.

**Голосовой вызов.** Агент передаёт текст просьбы, а KAIF добавляет обращение и представление. При вызове из основной копии звучит имя проекта, из именованного рабочего места — имя сеанса.

**Вход в чат и установка.** Для отмены `resume` можно написать `resume — отмена`. Подходит и явная отмена, которая называет `resume` в первой непустой строке ниже. Если проект настроил средство запуска тестов после появления записей о невыполненных проверках, KAIF засчитывает совпадающие прогоны и для этих записей. При чистой установке агент сохраняет последнюю контрольную точку перед итоговой проверкой. При переносе навыков из прежнего каталога KAIF предлагает выполнить `sync` перед сверкой манифеста. В задании обновления перечислены имена изменённых навыков, а переводы агент проверяет отдельно.

**Исправления в повторной сборке.** Если команда Node содержит флаги перед именем скрипта, KAIF сверяет установленную копию с исходником перед зачётом теста. [#231](https://github.com/MikalaiKryvusha/KAIF/issues/231)

В интерактивном чате Codex агент получает сигнал завершить текущую часть работы при 80% контекстного окна. Когда агент завершает ход после этого сигнала, KAIF запускает мягкое закрытие и передачу работы в новый чат. Если владелец даёт новое поручение во время начатой передачи, агент выполняет его в текущем ходе и затем возвращается к передаче. [#233](https://github.com/MikalaiKryvusha/KAIF/issues/233) · [#234](https://github.com/MikalaiKryvusha/KAIF/issues/234)

### Установка и обновление

Для нового проекта воспользуйтесь руководством по установке. Если KAIF уже развёрнут, следуйте инструкции по обновлению. При переносе прежних навыков автономной работы сверяйте изменения с правилами своего проекта. [Установка](https://github.com/MikalaiKryvusha/KAIF#2-установка) · [Обновление](https://github.com/MikalaiKryvusha/KAIF#6-обновление-форк-удаление)

Если у вас уже установлена версия 2.11, повторно запустите загрузчик из руководства по установке. Загрузчик применит исправления и сохранит местные правки для сверки. Поскольку номер версии совпадает, команда `update` сообщает, что установлена актуальная версия.

### Проверка и границы поддержки

На Windows проверены чистая установка и обновление с версий 2.9, 2.10 и 2.11 RC2. Сценарий закрытия Claude Code проверен запуском установленных обработчиков. Клиент обнаружил оба новых навыка, их сценарии прошли локальные проверки. Автоматический выбор навыка русского языка и восстановление ночного запуска после реального обрыва связи требуют отдельных испытаний. Адаптер Kimi Code находится в разработке.
