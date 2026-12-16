# CAT CPN TV — Mobile Reporting Workflow

## Purpose
Give authorised field reporters a phone-friendly way to submit story leads, drafts, photographs and short video clips to the newsroom. A submission is private until an editor approves it for publication.

## Reporter journey
1. Reporter signs in using an individual station account.
2. Reporter opens **Mobile Report** on a phone.
3. Reporter creates a submission with:
   - Headline / working title
   - News category
   - Location and event date
   - Short summary and draft
   - Source notes and links
   - Reporter name / staff identity (derived from the signed-in account)
   - Optional photo or video attachments
   - Confirmation that the reporter has permission to submit the material and that the information is honestly represented.
4. Reporter saves a draft or sends it to the editor.
5. The newsroom queue shows status: Draft, Submitted, In Review, Needs Changes, Approved, Published, or Rejected.
6. An editor checks accuracy, source quality, privacy, permissions, captions and safety before publication.
7. Only an authorised editor publishes a separate public news article. A reporter submission must never automatically become public.

## Editorial review
Editors should be able to:
- Open the full submission and preview attachments.
- Add private editorial notes and request corrections.
- Record a decision and the reviewing staff member.
- Approve a submission for conversion into a public article.
- Keep a correction history if a published story later needs amendment.

A submission marked **Approved** is still not public. Publication is a separate action in the existing Newsroom.

## Mobile-first design requirements
- Responsive single-column form with large touch targets.
- Save draft and submit buttons clearly separated.
- Upload progress, file size/type guidance and retryable failures.
- Warn before leaving a form with unsaved changes.
- Allow a reporter to view only their own submissions; editors and administrators can access the newsroom queue according to role.
- Do not require a reporter to upload a photo or video for a text-only story.

## Media handling and security
The current API already has authenticated, role-restricted Cloudinary signing and verification endpoints for image/video uploads. Reuse that controlled upload path rather than exposing storage secrets in the browser.
- Keep Cloudinary API secrets server-side.
- Apply file type and size validation on the server.
- Store only verified HTTPS media URLs and provider asset IDs.
- Restrict submission read/update access by role and ownership.
- Validate all input on the server, rate-limit submission endpoints, and log review decisions.
- Never store passwords, stream keys, private broadcast URLs or other credentials in story submissions.
- Do not collect precise reporter location in the background. A reporter may type a broad location relevant to the story.

## Data model proposal (not yet implemented)
A `NewsSubmission` record should contain:
- `title`, `category`, `summary`, `draftContent`
- `locationLabel`, `eventDate`
- `sourceNotes`, `sourceLinks`
- `attachments[]` with verified media URL, public ID, media type, caption and credit
- `reporterId`, `status`, `createdAt`, `updatedAt`
- `editorNotes`, `reviewedBy`, `reviewedAt`, `decisionHistory[]`
- `publishedArticleId` when an editor creates/publishes the public article

The server must enforce allowed status transitions and ownership; hiding buttons in the interface is not sufficient access control.

## Build sequence
1. Add the submission schema and database model.
2. Add authenticated API routes for reporter create/list/edit/submit and editor review/decision.
3. Add a dedicated mobile reporting page and an editor review queue.
4. Reuse the existing media upload flow for optional attachments.
5. Add tests for role permissions, ownership, validation, status transitions and unpublished privacy.
6. Deploy only after API and frontend checks pass, then test with a non-admin reporter account.

## Current implementation boundary
This document describes the planned workflow. It does **not** claim that a reporter portal, submission database model, review queue, or submission API has been implemented. The existing Newsroom can create and publish articles, and the API already supports authenticated media uploads, but the submission workflow above still needs development.
