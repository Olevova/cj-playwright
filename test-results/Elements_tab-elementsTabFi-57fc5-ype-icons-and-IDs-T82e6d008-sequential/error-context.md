# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: test\Elements_tab\elementsTabFiltering.test.ts >> Elements tab @Sd0af5d66 >> Display correct Type icons and IDs @T82e6d008
- Location: test\Elements_tab\elementsTabFiltering.test.ts:89:7

# Error details

```
TimeoutError: locator.click: Timeout 10000ms exceeded.
Call log:
  - waiting for locator('td[data-testid="data-name"]').nth(3)
    - locator resolved to <td data-column-key="name" data-testid="data-name" _ngcontent-ng-c836435126="" class="clickable ng-star-inserted">…</td>
  - attempting click action
    2 × waiting for element to be visible, enabled and stable
      - element is visible, enabled and stable
      - scrolling into view if needed
      - done scrolling
      - <app-linked-tasks _nghost-ng-c3479130605="" _ngcontent-ng-c2276171001="" class="ng-tns-c3479130605-21 ng-star-inserted">…</app-linked-tasks> from <app-element-popup class="ng-star-inserted" _nghost-ng-c2276171001="" _ngcontent-ng-c551026845="">…</app-element-popup> subtree intercepts pointer events
    - retrying click action
    - waiting 20ms
    2 × waiting for element to be visible, enabled and stable
      - element is visible, enabled and stable
      - scrolling into view if needed
      - done scrolling
      - <app-linked-tasks _nghost-ng-c3479130605="" _ngcontent-ng-c2276171001="" class="ng-tns-c3479130605-21 ng-star-inserted">…</app-linked-tasks> from <app-element-popup class="ng-star-inserted" _nghost-ng-c2276171001="" _ngcontent-ng-c551026845="">…</app-element-popup> subtree intercepts pointer events
    - retrying click action
      - waiting 100ms
    16 × waiting for element to be visible, enabled and stable
       - element is visible, enabled and stable
       - scrolling into view if needed
       - done scrolling
       - <app-linked-tasks _nghost-ng-c3479130605="" _ngcontent-ng-c2276171001="" class="ng-tns-c3479130605-21 ng-star-inserted">…</app-linked-tasks> from <app-element-popup class="ng-star-inserted" _nghost-ng-c2276171001="" _ngcontent-ng-c551026845="">…</app-element-popup> subtree intercepts pointer events
     - retrying click action
       - waiting 500ms

```

# Page snapshot

```yaml
- generic [ref=e5]:
  - generic [ref=e6]:
    - img [ref=e8]
    - navigation [ref=e15]:
      - generic [ref=e17] [cursor=pointer]:
        - img [ref=e18]
        - generic [ref=e20]: Dashboard
      - list [ref=e22]:
        - listitem [ref=e23]:
          - generic [ref=e24] [cursor=pointer]:
            - img [ref=e25]
            - generic [ref=e27]: My tasks
        - listitem [ref=e28]:
          - link "Projects" [ref=e29] [cursor=pointer]:
            - /url: /company/88/projects
            - img [ref=e30]
            - generic [ref=e32]: Projects
        - listitem [ref=e33]:
          - link "Color Boards" [ref=e34] [cursor=pointer]:
            - /url: /company/88/color-boards
            - img [ref=e35]
            - generic [ref=e37]: Color Boards
        - listitem [ref=e38]:
          - link "Trades" [ref=e39] [cursor=pointer]:
            - /url: /company/88/trades
            - img [ref=e40]
            - generic [ref=e42]: Trades
        - listitem [ref=e43]:
          - generic [ref=e44] [cursor=pointer]:
            - img [ref=e45]
            - generic [ref=e47]: Users
        - listitem [ref=e48]:
          - generic [ref=e49] [cursor=pointer]:
            - img [ref=e50]
            - generic [ref=e52]: Templates
    - paragraph [ref=e53]:
      - generic [ref=e54]:
        - img [ref=e55]
        - generic [ref=e57]: AT2024
      - img [ref=e60] [cursor=pointer]
  - generic [ref=e63]:
    - banner [ref=e65]:
      - generic [ref=e66]:
        - heading "InG61B/ Elements" [level=1] [ref=e67]:
          - generic [ref=e68]: InG61B/
          - generic [ref=e69]: Elements
        - generic [ref=e70]:
          - button "8" [ref=e72] [cursor=pointer]:
            - img [ref=e73]
            - generic [ref=e76]: "8"
          - button "Vova CA test1" [ref=e78] [cursor=pointer]:
            - img [ref=e79]
            - text: Vova CA test1
            - img [ref=e81]
    - generic [ref=e84]:
      - list [ref=e86]:
        - listitem [ref=e87]:
          - link "Builder" [ref=e88] [cursor=pointer]:
            - /url: /company/88/projects/1906/builder
        - listitem [ref=e89]:
          - link "Elements" [ref=e90] [cursor=pointer]:
            - /url: /company/88/projects/1906/elements
        - listitem [ref=e91]:
          - link "Project Progress" [ref=e92] [cursor=pointer]:
            - /url: /company/88/projects/1906/progress
        - listitem [ref=e93]:
          - link "Tasks" [ref=e94] [cursor=pointer]:
            - /url: /company/88/projects/1906/tasks
        - listitem [ref=e95]:
          - link "Schedule" [ref=e96] [cursor=pointer]:
            - /url: /company/88/projects/1906/schedule
        - listitem [ref=e97]:
          - link "Activity" [ref=e98] [cursor=pointer]:
            - /url: /company/88/projects/1906/activity
        - listitem [ref=e99]:
          - link "Documents" [ref=e100] [cursor=pointer]:
            - /url: /company/88/projects/1906/documents
        - listitem [ref=e101]:
          - link "Drawings" [ref=e102] [cursor=pointer]:
            - /url: /company/88/projects/1906/drawings
        - listitem [ref=e103]:
          - link "Materials" [ref=e104] [cursor=pointer]:
            - /url: /company/88/projects/1906/materials
        - listitem [ref=e105]:
          - link "Users" [ref=e106] [cursor=pointer]:
            - /url: /company/88/projects/1906/users
        - listitem [ref=e107]:
          - link "Settings" [ref=e108] [cursor=pointer]:
            - /url: /company/88/projects/1906/settings
      - generic [ref=e110]:
        - paragraph [ref=e111]: Project Progress
        - generic [ref=e113]: 0 %
    - generic [ref=e114]:
      - generic [ref=e116]:
        - generic [ref=e117]:
          - button "Filters" [ref=e118] [cursor=pointer]:
            - img [ref=e119]
            - generic [ref=e121]: Filters
          - generic [ref=e123]:
            - img [ref=e124]
            - textbox [ref=e126]:
              - /placeholder: Search by ID, Name
        - button [ref=e128] [cursor=pointer]:
          - img [ref=e129]
      - generic [ref=e131]:
        - table [ref=e134]:
          - rowgroup [ref=e144]:
            - row "ID Type Name Start Date End Date Duration Linked Type Status Weight" [ref=e145]:
              - columnheader "ID" [ref=e146]:
                - generic [ref=e149]: ID
              - columnheader "Type Name" [ref=e150]:
                - generic [ref=e153]: Type Name
              - columnheader "Start Date" [ref=e154]:
                - generic [ref=e157]: Start Date
              - columnheader "End Date" [ref=e158]:
                - generic [ref=e161]: End Date
              - columnheader "Duration" [ref=e162]:
                - generic [ref=e165]: Duration
              - columnheader "Linked Type" [ref=e166]:
                - generic [ref=e169]: Linked Type
              - columnheader "Status" [ref=e170]:
                - generic [ref=e173]: Status
              - columnheader "Weight" [ref=e174]:
                - generic [ref=e177]: Weight
          - rowgroup [ref=e178]:
            - row "AWY2-F1 Floor 1 - - - Floor 1 0 % -" [ref=e179]:
              - cell "AWY2-F1" [ref=e180] [cursor=pointer]:
                - generic "AWY2-F1" [ref=e181]:
                  - generic [ref=e183]: AWY2-F1
              - cell "Floor 1" [ref=e184] [cursor=pointer]:
                - generic "Floor 1" [ref=e185]:
                  - generic [ref=e189]:
                    - img [ref=e192]
                    - generic [ref=e194]: Floor 1
              - cell "-" [ref=e195]:
                - generic "-" [ref=e196]:
                  - generic [ref=e199]: "-"
              - cell "-" [ref=e200]:
                - generic "-" [ref=e201]:
                  - generic [ref=e204]: "-"
              - cell "-" [ref=e205]:
                - generic "-" [ref=e206]:
                  - generic [ref=e207]: "-"
              - cell "Floor 1" [ref=e208]:
                - generic "Floor 1" [ref=e209]:
                  - paragraph [ref=e212]:
                    - generic [ref=e214]:
                      - img [ref=e215]
                      - generic [ref=e217]: Floor 1
              - cell "0 %" [ref=e218]:
                - generic "0 %" [ref=e219]:
                  - generic [ref=e226]: 0 %
              - cell "-" [ref=e227]:
                - generic "-" [ref=e228]:
                  - generic [ref=e230]: "-"
            - row "AWY2-U1 SUg1l3 - - - Floor 1 SUg1l3 0 % -" [ref=e231]:
              - cell "AWY2-U1" [ref=e232] [cursor=pointer]:
                - generic "AWY2-U1" [ref=e233]:
                  - generic [ref=e235]: AWY2-U1
              - cell "SUg1l3" [ref=e236] [cursor=pointer]:
                - generic "SUg1l3" [ref=e237]:
                  - generic [ref=e241]:
                    - img [ref=e244]
                    - generic [ref=e246]: SUg1l3
              - cell "-" [ref=e247]:
                - generic "-" [ref=e248]:
                  - generic [ref=e251]: "-"
              - cell "-" [ref=e252]:
                - generic "-" [ref=e253]:
                  - generic [ref=e256]: "-"
              - cell "-" [ref=e257]:
                - generic "-" [ref=e258]:
                  - generic [ref=e259]: "-"
              - cell "Floor 1 SUg1l3" [ref=e260]:
                - generic "Floor 1SUg1l3" [ref=e261]:
                  - paragraph [ref=e264]:
                    - generic [ref=e265]:
                      - generic [ref=e267]: Floor 1
                      - img [ref=e268]
                      - generic [ref=e270]:
                        - img [ref=e271]
                        - generic [ref=e273]: SUg1l3
              - cell "0 %" [ref=e274]:
                - generic "0 %" [ref=e275]:
                  - generic [ref=e282]: 0 %
              - cell "-" [ref=e283]:
                - generic "-" [ref=e284]:
                  - generic [ref=e286]: "-"
            - row "AWY2-R1 KBtWhL - - - Floor 1 SUg1l3 KBtWhL 0 % -" [ref=e287]:
              - cell "AWY2-R1" [ref=e288] [cursor=pointer]:
                - generic "AWY2-R1" [ref=e289]:
                  - generic [ref=e291]: AWY2-R1
              - cell "KBtWhL" [ref=e292] [cursor=pointer]:
                - generic "KBtWhL" [ref=e293]:
                  - generic [ref=e297]:
                    - img [ref=e300]
                    - generic [ref=e302]: KBtWhL
              - cell "-" [ref=e303]:
                - generic "-" [ref=e304]:
                  - generic [ref=e307]: "-"
              - cell "-" [ref=e308]:
                - generic "-" [ref=e309]:
                  - generic [ref=e312]: "-"
              - cell "-" [ref=e313]:
                - generic "-" [ref=e314]:
                  - generic [ref=e315]: "-"
              - cell "Floor 1 SUg1l3 KBtWhL" [ref=e316]:
                - generic "Floor 1SUg1l3KBtWhL" [ref=e317]:
                  - paragraph [ref=e320]:
                    - generic [ref=e321]:
                      - generic [ref=e323]: Floor 1
                      - img [ref=e324]
                      - generic [ref=e327]: SUg1l3
                      - img [ref=e328]
                      - generic [ref=e330]:
                        - img [ref=e331]
                        - generic [ref=e333]: KBtWhL
              - cell "0 %" [ref=e334]:
                - generic "0 %" [ref=e335]:
                  - generic [ref=e342]: 0 %
              - cell "-" [ref=e343]:
                - generic "-" [ref=e344]:
                  - generic [ref=e346]: "-"
            - row "AWY2-1 G8j6zD - - - Floor 1 SUg1l3 KBtWhL G8j6zD To Do 0 %" [ref=e347]:
              - cell "AWY2-1" [ref=e348] [cursor=pointer]:
                - generic "AWY2-1" [ref=e349]:
                  - generic [ref=e351]: AWY2-1
              - cell "G8j6zD" [ref=e352] [cursor=pointer]:
                - generic "G8j6zD" [ref=e353]:
                  - generic [ref=e357]:
                    - img [ref=e360]
                    - generic [ref=e362]: G8j6zD
              - cell "-" [ref=e363]:
                - generic "-" [ref=e364]:
                  - generic [ref=e367]: "-"
              - cell "-" [ref=e368]:
                - generic "-" [ref=e369]:
                  - generic [ref=e372]: "-"
              - cell "-" [ref=e373]:
                - generic "-" [ref=e374]:
                  - generic [ref=e375]: "-"
              - cell "Floor 1 SUg1l3 KBtWhL G8j6zD" [ref=e376]:
                - generic "Floor 1SUg1l3KBtWhLG8j6zD" [ref=e377]:
                  - paragraph [ref=e380]:
                    - generic [ref=e381]:
                      - generic [ref=e383]: Floor 1
                      - img [ref=e384]
                      - generic [ref=e387]: SUg1l3
                      - img [ref=e388]
                      - generic [ref=e391]: KBtWhL
                      - img [ref=e392]
                      - generic [ref=e394]:
                        - img [ref=e395]
                        - generic [ref=e397]: G8j6zD
              - cell "To Do 0 %" [ref=e398]:
                - generic "To Do 0 %" [ref=e399]:
                  - generic [ref=e401]:
                    - button "To Do" [ref=e402]
                    - generic [ref=e403]: 0 %
              - cell [ref=e404]:
                - img [ref=e408]
            - row "AWY2-F2 HtnSA7 - - - HtnSA7 0 % -" [ref=e410]:
              - cell "AWY2-F2" [ref=e411] [cursor=pointer]:
                - generic "AWY2-F2" [ref=e412]:
                  - generic [ref=e414]: AWY2-F2
              - cell "HtnSA7" [ref=e415] [cursor=pointer]:
                - generic "HtnSA7" [ref=e416]:
                  - generic [ref=e420]:
                    - img [ref=e423]
                    - generic [ref=e425]: HtnSA7
              - cell "-" [ref=e426]:
                - generic "-" [ref=e427]:
                  - generic [ref=e430]: "-"
              - cell "-" [ref=e431]:
                - generic "-" [ref=e432]:
                  - generic [ref=e435]: "-"
              - cell "-" [ref=e436]:
                - generic "-" [ref=e437]:
                  - generic [ref=e438]: "-"
              - cell "HtnSA7" [ref=e439]:
                - generic "HtnSA7" [ref=e440]:
                  - paragraph [ref=e443]:
                    - generic [ref=e445]:
                      - img [ref=e446]
                      - generic [ref=e448]: HtnSA7
              - cell "0 %" [ref=e449]:
                - generic "0 %" [ref=e450]:
                  - generic [ref=e457]: 0 %
              - cell "-" [ref=e458]:
                - generic "-" [ref=e459]:
                  - generic [ref=e461]: "-"
        - generic [ref=e463]:
          - generic [ref=e464]:
            - paragraph [ref=e465]: Show
            - generic [ref=e467]:
              - paragraph [ref=e468]: "50"
              - img [ref=e469] [cursor=pointer]
            - paragraph [ref=e471]: "Total: 5"
          - generic:
            - list
      - generic [ref=e473]:
        - button [ref=e474] [cursor=pointer]:
          - img [ref=e475]
        - generic [ref=e477]:
          - generic [ref=e478]:
            - paragraph [ref=e480]:
              - generic [ref=e481]: InG61B /
              - generic [ref=e482]: Floor 1
              - text: /
              - generic [ref=e483]: SUg1l3
              - text: /
              - generic [ref=e484]: KBtWhL
              - text: /
              - generic [ref=e485] [cursor=pointer]: AWY2-R1
              - img [ref=e487] [cursor=pointer]
            - generic [ref=e489]:
              - img [ref=e492]
              - paragraph [ref=e494]: KBtWhL
          - generic [ref=e496]:
            - paragraph [ref=e497]: "Status Progress:"
            - generic [ref=e498]: 0 %
          - generic [ref=e503]:
            - generic [ref=e504]:
              - generic [ref=e505]: Start Date
              - generic [ref=e508]:
                - textbox "MM.DD.YY" [ref=e509]
                - button [ref=e510] [cursor=pointer]:
                  - img [ref=e511]
            - generic [ref=e513]:
              - generic [ref=e514]: End Date
              - generic [ref=e517]:
                - textbox "MM.DD.YY" [ref=e518]
                - button [ref=e519] [cursor=pointer]:
                  - img [ref=e520]
            - button "Apply" [disabled] [ref=e522]
          - generic [ref=e524]:
            - paragraph [ref=e525]: The Room does not contain Linked tasks
            - button "Create Task" [ref=e526] [cursor=pointer]:
              - img [ref=e527]
              - text: Create Task
            - list
        - generic [ref=e529]:
          - list [ref=e531]:
            - listitem [ref=e532]:
              - generic [ref=e533] [cursor=pointer]: Activity
            - listitem [ref=e534]:
              - generic [ref=e535] [cursor=pointer]: History
            - listitem [ref=e536]:
              - generic [ref=e537] [cursor=pointer]: Files
          - generic [ref=e539]:
            - generic [ref=e541]:
              - generic [ref=e542]: "Files:"
              - generic [ref=e547]:
                - paragraph [ref=e549] [cursor=pointer]:
                  - img [ref=e550]
                  - text: Add file
                - list
            - generic [ref=e553]:
              - generic [ref=e555]:
                - generic [ref=e556]: "Comment:"
                - generic [ref=e558]:
                  - generic [ref=e559]:
                    - text: Write a comment...
                    - paragraph [ref=e560]
                  - text: "Visit URL: EditRemove"
                - list
              - paragraph [ref=e561]: No comments or status changes have been added yet
```

# Test source

```ts
  448 |   /**
  449 |    * Attaches a file to the comment editor, optionally typing comment text and saving.
  450 |    * @param comment - Text to type into the comment editor, or `false` to skip typing.
  451 |    * @param file - File name to attach via the comment toolbar.
  452 |    * @param notification - Whether to click Save and wait for success notification.
  453 |    */
  454 |   async addFileToComment(comment: string | false, file: string, notification = true): Promise<void> {
  455 |     await this.commentEditorInput.click();
  456 |     if (comment) {
  457 |       await this.commentEditorInput.fill(comment);
  458 |     }
  459 |     await this.attachFile(this.commentFileInput.first(), file);
  460 |     if (notification) {
  461 |       await expect(this.saveCommentBtn).toBeVisible();
  462 |       await this.saveCommentBtn.click();
  463 |       await this.waitForSuccess();
  464 |     }
  465 |   }
  466 | 
  467 |   /**
  468 |    * Returns true if the given file name is visible anywhere in the current file list.
  469 |    * Checks `.fileName-with-timeLeft` elements — the file name labels in the Files tab.
  470 |    * Use after `goToFilesTabInPopup()` to verify a file was added or removed.
  471 |    */
  472 |   async isFileVisibleInList(fileName: string): Promise<boolean> {
  473 |     const count = await this.fileNameEl.count();
  474 |     for (let i = 0; i < count; i++) {
  475 |       const text = (await this.fileNameEl.nth(i).innerText()).trim().toLowerCase();
  476 |       if (text === fileName.toLowerCase().trim()) return true;
  477 |     }
  478 |     return false;
  479 |   }
  480 | 
  481 |   /** Edits a comment and optionally waits for success notification. */
  482 |   async editComment(oldComment: string, newComment: string, notification = true): Promise<void> {
  483 |     await this.editCommentInPopUp(oldComment, newComment);
  484 |     if (notification) await this.waitForSuccess();
  485 |   }
  486 | 
  487 |   /** Deletes a comment and optionally waits for success notification. */
  488 |   async deleteComment(commentText: string, notification = true): Promise<void> {
  489 |     await this.deleteCommentFromPopUp(commentText);
  490 |     if (notification) await this.waitForSuccess();
  491 |   }
  492 | 
  493 |   /** Deletes a file from the Files tab and optionally waits for success notification. */
  494 |   async deleteFile(file: string, notification = true): Promise<void> {
  495 |     await this.deleteFileInPopUp(file);
  496 |     if (notification) await this.waitForSuccess();
  497 |   }
  498 | 
  499 |   /**
  500 |    * Attaches a series of files to the comment editor without saving.
  501 |    * Used to trigger the "too many attachments" validation error.
  502 |    */
  503 |   async addingCertainNumberOfFilesToComments(iterations = 5): Promise<void> {
  504 |     for (let i = 0; i < iterations; i++) {
  505 |       const fileForAttach = i % 2 === 0 ? config.attachmentFileDoc : config.attachmentFilePhoto;
  506 |       if (i > 4) {
  507 |         await this.addFileToComment('comments', fileForAttach, true);
  508 |       } else {
  509 |         await this.addFileToComment(false, fileForAttach, false);
  510 |       }
  511 |     }
  512 |   }
  513 | 
  514 |   // ── Elements-tab specific actions ─────────────────────────────────────────
  515 | 
  516 |   /**
  517 |    * Returns the ID shown in the currently open item popup.
  518 |    * Accepts an optional CSS selector (e.g. '.area-details-way.area-code' for areas).
  519 |    * Defaults to the element-code breadcrumb used for floor/unit/room popups.
  520 |    */
  521 |   async getItemIdOnPopUp(css?: string | null): Promise<string> {
  522 |     if (css) return (await this.page.locator(css).first().innerText()).trim();
  523 |     return this.getItemIdOnPopup();
  524 |   }
  525 | 
  526 |   /** Silently closes any open element popup so table cells are clickable. */
  527 |   private async dismissOpenElementPopup(): Promise<void> {
  528 |     const crossBtn = this.page.locator('app-element-popup .close-modal-icon').first();
  529 |     if (!(await crossBtn.isVisible())) return;
  530 |     await crossBtn.click().catch(() => {});
  531 |     await crossBtn.waitFor({ state: 'detached', timeout: 5000 }).catch(() => {});
  532 |   }
  533 | 
  534 |   /**
  535 |    * Finds the row whose name AND type attribute both match, then clicks it to open the popup.
  536 |    * Maps Selenium openPopUpByNameAndType() — uses .task-type-icon-wrapper[type] and .element-name__label.
  537 |    */
  538 |   async openPopUpByNameAndType(name: string, type: string): Promise<void> {
  539 |     await this.dismissOpenElementPopup();
  540 |     await expect(this.elementsTableNameCells.first()).toBeVisible();
  541 |     const cells = await this.elementsTableNameCells.all();
  542 |     for (const cell of cells) {
  543 |       const elType = await cell.locator('.task-type-icon-wrapper').getAttribute('type').catch(() => null);
  544 |       const nameEl = cell.locator('.element-name__label.clamp-text');
  545 |       if ((await nameEl.count()) === 0) continue;
  546 |       const elText = (await nameEl.innerText()).trim();
  547 |       if (elType === type && elText === name) {
> 548 |         await cell.click();
      |                    ^ TimeoutError: locator.click: Timeout 10000ms exceeded.
  549 |         await this.page.locator('app-element-popup .modal, app-area-form .modal').waitFor({ state: 'visible', timeout: 10000 });
  550 |         return;
  551 |       }
  552 |     }
  553 |     throw new Error(`No element found with name "${name}" and type "${type}"`);
  554 |   }
  555 | 
  556 |   /**
  557 |    * Clicks the ID cell in the elements table to open the item popup.
  558 |    * Maps Selenium openPopUpById().
  559 |    */
  560 |   async openPopUpById(id: string): Promise<void> {
  561 |     await this.dismissOpenElementPopup();
  562 |     const idCell = this.elementsTableIdCells
  563 |       .filter({ hasText: new RegExp(`^\\s*${id}\\s*$`) })
  564 |       .first();
  565 |     await expect(idCell).toBeVisible();
  566 |     await idCell.click();
  567 |     await this.page.locator('app-element-popup .modal').waitFor({ state: 'visible', timeout: 10000 });
  568 |   }
  569 | 
  570 |   /**
  571 |    * Searches the elements table by name OR by ID, verifies the result, then optionally clears.
  572 |    * Pass `name` as a string to search by name, or `false` + `id` to search by ID.
  573 |    * Maps Selenium searchingAreasByNameOrId().
  574 |    */
  575 |   async searchingAreasByNameOrId(
  576 |     name: string | false,
  577 |     id: string | false = false,
  578 |     clearSearching = true,
  579 |   ): Promise<void> {
  580 |     const textForSearch = name || id;
  581 |     if (!textForSearch) return;
  582 | 
  583 |     await this.enterSearchText(String(textForSearch).trim());
  584 |     await expect(this.elementsTableRows.first()).toBeVisible({ timeout: 10000 });
  585 | 
  586 |     if (id) {
  587 |       const row = await this.getAreaRowById(String(id));
  588 |       if (!row) throw new Error(`ID "${id}" not found in table after search`);
  589 |     }
  590 |     if (name) {
  591 |       const cells = await this.elementsTableNameCells.all();
  592 |       let found = false;
  593 |       for (const cell of cells) {
  594 |         const nameEl = cell.locator('.element-name__label');
  595 |         if ((await nameEl.count()) > 0) {
  596 |           const text = (await nameEl.innerText()).trim();
  597 |           if (text === (name as string).trim()) { found = true; break; }
  598 |         }
  599 |       }
  600 |       if (!found) throw new Error(`Name "${name}" not found in table after search`);
  601 |     }
  602 | 
  603 |     if (clearSearching) {
  604 |       await this.clearSearchInput();
  605 |       await expect(this.elementsTableRows.first()).toBeVisible({ timeout: 10000 });
  606 |     }
  607 |   }
  608 | 
  609 |   /**
  610 |    * Opens the filter panel, applies the specified filters, then closes the panel.
  611 |    * Accepted placeholders: "Select Type", "Select Floor", "Select Status".
  612 |    * Maps Selenium filterElements().
  613 |    */
  614 |   async filterElements(
  615 |     obj: { type?: string | false; floor?: string | false; status?: string | false } = {},
  616 |   ): Promise<void> {
  617 |     const { type = false, floor = false, status = false } = obj;
  618 |     await this.filter.openFilterPanel();
  619 |     if (type)   await this.filter.selectFilterOption('Select Type',   type as string);
  620 |     if (floor)  await this.filter.selectFilterOption('Select Floor',  floor as string);
  621 |     if (status) await this.filter.selectFilterOption('Select Status', status as string);
  622 |     await this.filter.closeFilterPanel();
  623 |   }
  624 | 
  625 |   /**
  626 |    * Verifies every visible row matches the applied filter criteria.
  627 |    * type  → checks .task-type-icon-wrapper[type] attribute on each row.
  628 |    * floor → checks app-linked-element-type text contains the floor name.
  629 |    * status → checks .area-status-btn text contains the status name.
  630 |    * Maps Selenium chekElementsFilter().
  631 |    */
  632 |   async chekElementsFilter(
  633 |     obj: { type?: string | false; floor?: string | false; status?: string | false } = {},
  634 |   ): Promise<void> {
  635 |     const { type = false, floor = false, status = false } = obj;
  636 |     await expect(this.elementsTableRows.first()).toBeVisible();
  637 | 
  638 |     if (type) {
  639 |       const count = await this.elementsTypeIcons.count();
  640 |       for (let i = 0; i < count; i++) {
  641 |         const actual = await this.elementsTypeIcons.nth(i).getAttribute('type');
  642 |         expect(actual, `Row ${i}: expected type "${type}" but got "${actual}"`).toBe(type);
  643 |       }
  644 |     }
  645 |     if (floor) {
  646 |       await this.checkAllElementsContainText(this.elementsLinkedTypeComponents, floor as string);
  647 |     }
  648 |     if (status) {
```