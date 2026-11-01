# Harbor Trading: repair the shared office runtime — acceptance criteria

```json
[
  {
    "id": "ac_1",
    "text": "The tools/autonomy_budget_test.js file verifies the hourly tick cap and passes with exit code 0."
  },
  {
    "id": "ac_2",
    "text": "Running tools/vocabulary_test.js with AGENCY_STATE_DIR pointed at the live state leaves state/agency.json unchanged."
  },
  {
    "id": "ac_3",
    "text": "A sender file in Harbor calls interoffice.js send with from set to harbor and to set to foundry."
  },
  {
    "id": "ac_4",
    "text": "The foundry-inbox.js file creates a project record whose client field equals harbor."
  },
  {
    "id": "ac_5",
    "text": "The same run creates a task record whose projectId matches that project and whose phase equals Planning."
  },
  {
    "id": "ac_6",
    "text": "The tools/interoffice_test.js file verifies a signed harbor-to-foundry project_proposal envelope and returns exit code 0."
  }
]
```
