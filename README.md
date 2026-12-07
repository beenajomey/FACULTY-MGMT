# Faculty Curriculum Management System (VJCET sample)
Static site: HTML5, CSS3, vanilla JavaScript, local JSON. No build, no installs. **Demo data: replace before publishing.**

## Run locally
Browsers block JSON loading from `file://`. Serve the folder over HTTP: in VS Code install **Live Server**, right-click `index.html`, choose *Open with Live Server*. Or run `python3 -m http.server` in this folder and open http://localhost:8000.

## Folder layout
`index/subjects/subject/archive/profile.html`, `css/style.css`, `js/config.js` (your details), `js/app.js` (logic, do not edit), `assets/`, `materials/academic-index.json`, and `materials/<year>/<branch>/<semester>/<subject-slug>/` holding `subject.json`, `materials.json` and the files.

## Customise
Edit `js/config.js`: name, bio, qualifications, email, links (blank = hidden), `currentAcademicYear`, colours. Empty `publications` hides that section. Replace `assets/faculty-photo.svg` and `assets/college-logo.svg` (or use .jpg/.png and update the two paths in config.js).

## Add content (no code changes)
1. **New subject / semester / branch / academic year**: create the folder `materials/<year>/<BRANCH>/<SEM>/<subject-slug>/` (lowercase, hyphens). Add `subject.json` and `materials.json` (copy an existing one), then add one entry to `materials/academic-index.json` with a **unique** `id`. Filters build themselves from this index, so a new branch, semester or year only needs a subject registered under it. Any year earlier than `currentAcademicYear` appears in the Archive.
2. **New module**: add `{ "id": "module-06", "name": "..." }` to `subject.json` and create `modules/module-06/`.
3. **New material**: put the file in the right folder, then add to `materials.json`:
   `{ "title": "Relational Model Notes", "category": "modules", "module": "module-02", "type": "Lecture Notes", "file": "modules/module-02/relational-model.pdf", "description": "Short text" }`
   Non-module items use a `category` such as `assignments`, `lab-materials`, `sample-programs`, `references`, `internal-examinations`, `previous-university-papers`, `additional-resources`. `file` is relative to the subject folder.
4. **Remove / rename**: delete or rename the file, then update its `materials.json` entry.

Previews: PDF, images, txt, md, csv, sql, py, c, cpp, java, js. Other types (docx, pptx, xlsx, zip) download only.

## Troubleshooting
- "Must be opened through a web server": see Run locally.
- Subject not found: the `id` in the URL must match `academic-index.json`.
- Preview fails: check the file exists and the path/case in `materials.json` (JSON needs commas and double quotes).
- Only publish materials you are allowed to share. No student data, passwords or confidential papers.
