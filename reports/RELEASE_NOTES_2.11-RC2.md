# KAIF 2.11 RC2

Второй полевой кандидат перед стабильной 2.11. Состав выпуска и границы поддержки описаны в [нотах 2.11](RELEASE_NOTES_2.11.md).

В RC2 команды `resume — cancel` и `резюм — не запускай` отменяют ритуал входа. На первой непустой строке ниже команды навык можно отменить явно, например `cancel resume`. Ограничение для следующей задачи, например `Do not run tests`, применяется после входа. [Полевой отчёт RC1](https://github.com/MikalaiKryvusha/KAIF/issues/228)

Для полевого обновления укажите локальный каталог `dist` из комплекта RC2:

```powershell
node .kaif/kaif-core.mjs update --source "<путь к RC2>/dist"
```

Для проекта на локальном RC1 добавьте `--baseline "<путь к RC1>/dist"`. Сверьте задание обновления с местными правилами, особенно если ранее меняли хук `prompt-resume-word.mjs`, и завершите обновление через `update-verify`.

## English

KAIF 2.11 RC2 recognizes explicit cancellation after a dash and on the first nonblank line below the command when it names the skill. An instruction about the task still runs after the entry ritual. Update from the pinned RC2 `dist` directory. When updating a local RC1 installation, pass its original `dist` as `--baseline` and review any local changes to the resume hook before running `update-verify`. See the [full changes](RELEASE_NOTES_2.11.md).
