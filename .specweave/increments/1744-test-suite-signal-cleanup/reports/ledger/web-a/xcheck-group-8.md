# Cross-check group 8 (web-a chunks 36-40)

Delete rows in group: 102 (36: 1, 37: 35, 38: 28, 39: 24, 40: 14). Sampled: 17 (all categories seen: copy-style, trivial, mock-mirror, duplicate, each-row, plus whole-file rows). Reversed: 0. Agreement: 17/17 = 100%.

Sampled: 36 LinkedAssistantOfflineSeats plain line; 37 MachineHandoffDialog no-remember control, NewProjectFolderPicker pasted path (twin cleanPastedPath) and older-server outcome (twin folderChoiceState), projectEnvironmentDraft save-error match (trivial lookup); 38 ProjectFolderChange Detach button order, ProjectFolderCopies Folder missing/Relink, ProjectKnowledge failed first build (twin projectKnowledgeModel.test.ts), ProjectFolderDetach fallback; 39 ProjectModelsTab whole-value reset text, ProjectRoutines open thread, projectSettingsSearch Advisor each-row; 40 ProjectUsage mock-mirror, attachments "prepares every image" (twin "shrinks an image over 10 MB"), lifecycle "offers nothing in the browser".
Closest call: attachments "prepares every image" also asserts the sent attachment is the shrunk file; the shrink and HEIC cases keep that path, so the delete stands.
