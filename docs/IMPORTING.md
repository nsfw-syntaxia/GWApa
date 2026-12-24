# Importing your grades ₊˚⊹♡

GWApa starts empty. Your grades are never part of the app or this repository, so there is nothing to see until you add them.

You can type them in under **Records**, or import a backup file.

## Import a file

1. Open the **Backup** tab.
2. Press **Import backup** and pick a `.json` file.
3. If you already have data, confirm the replace. Importing **replaces** everything, it does not merge.

Want to look around first? Import [`sample-backup.json`](sample-backup.json). Every subject and grade in it is made up.

## What the file looks like

```json
{
  "target": 4.6,
  "pass": 60,
  "terms": [
    {
      "name": "AY 2030-2031 · 1st Semester",
      "subjects": [
        { "code": "DEMO101", "desc": "Intro to Sample Studies", "units": 3, "mid": "4.5", "final": "4.6", "excl": false, "goal": 4.5 }
      ]
    }
  ]
}
```

| Field | Needed | What it is |
| --- | --- | --- |
| `terms` | yes | list of semesters |
| `terms[].name` | | label, such as `AY 2030-2031 · 1st Semester` |
| `terms[].subjects` | yes | list of subjects (can be empty) |
| `code`, `desc` | | subject code and title |
| `units` | | number of units |
| `mid`, `final` | | grade as text, such as `"4.5"`; `""` if not out yet; `"INC"` works too |
| `excl` | | `true` leaves the subject out of the GWA (NSTP) |
| `goal` | | grade you're aiming for, default `4.5` |
| `target` | | GWA you're aiming for |
| `pass` | | percent that counts as 3.0, default `60` |

### Score breakdown (optional)

Add `scheme` to a subject to use the finals calculator with your own scores:

```json
"scheme": {
  "mw": 50,
  "mid": [{ "name": "Formative", "w": 40, "scores": [{ "name": "Quiz 1", "got": 18, "of": 20 }] }],
  "fin": [{ "name": "Final exam", "w": 20, "scores": [] }]
}
```

`mw` is the midterm's share of the final grade in percent, `w` is each part's weight, and `"complete": true` on a part means all of its scores are in.

A subject can also have a `note` (its diary note). The app's own exports may include an `extras` field with your study space and game progress. Leave it out and your current study data stays as it is.

## If it won't import

The message names the problem, for example `Term 1, subject 2 units should be a number, zero or higher.` The file must be valid JSON and under 2 MB. Nothing changes unless the whole file is accepted.

## Keep it private

Name your backups `gwapa-something.json`; git ignores those. Don't commit real grades, names or ID numbers.
