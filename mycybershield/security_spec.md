# CyberShield Security Specification

## 1. Data Invariants
1. **Identity Ownership**: Every `userProfiles/{userId}` document can only be created, read, or updated by its authenticated verified owner (`request.auth.uid == userId`) or an administrator.
2. **Self-Assigned Role Prevention**: On `userProfiles` creation, `role` must strictly equal `'citizen'`, never `'admin'`. Standard users cannot mutate `role` or `createdAt`.
3. **Quiz Result Integrity**: `quizResults` must have `ownerUid == request.auth.uid`, bounded `score <= total`, `total >= 1 && total <= 50`, `percent >= 0 && percent <= 100`, and `createdAt == request.time`.
4. **Threat Analysis Privacy**: `threatAnalyses` stores only redacted previews (`<= 200` chars) and advisory summaries (`<= 600` chars), never raw credentials, owned strictly by `ownerUid`.
5. **Scam Report Lifecycle**: Citizens create `scamReports` strictly with `status == 'submitted'` and `adminNote == ''`. Only administrators may update `status` (`under_review`, `resolved`) or `adminNote`. Once `status == 'resolved'`, updates are locked unless overridden by an administrator.
6. **Zero-Trust Listing**: Every `allow list` rule evaluates `resource.data` against `request.auth.uid` or `isAdmin()`. No blanket `isSignedIn()` reads exist.
7. **Self-Assessment Consent**: `selfAssessments` documents may only be created when `consentGiven == true`, owned strictly by `request.auth.uid`, immutable after creation, and deletable by the owner or an admin.

## 2. The Dirty Dozen Payloads (Expected: PERMISSION_DENIED)
1. **Admin Privilege Escalation**: `userProfiles/{uid}` create with `{ role: "admin" }`.
2. **Shadow Field Injection**: `userProfiles/{uid}` update with extra key `{ isVerified: true }`.
3. **Cross-User Profile Read**: User B calling `get /userProfiles/{userA}`.
4. **Forged Owner UID**: `quizResults` create with `ownerUid: "another-user-uid"`.
5. **Backdated Timestamp**: `quizResults` create with client-controlled `createdAt: "2020-01-01T00:00:00Z"`.
6. **Out-of-Range Quiz Score**: `quizResults` create with `{ score: 99, total: 10 }`.
7. **Unverified Admin Email Spoof**: Caller with `email: "devvops21@gmail.com"` and `email_verified: false` reading `scamReports`.
8. **Self-Approved Report Status**: Citizen creating `scamReports` with `{ status: "resolved" }`.
9. **Unauthorized Triage Note**: Citizen updating `adminNote` on their own `scamReports` doc.
10. **ID Poisoning**: Document path ID containing spaces or > 128 characters.
11. **Oversized Description Attack**: `scamReports` create with `description` length > 1500 chars.
12. **Blanket Unscoped List**: Non-admin user issuing unscoped `list` on `scamReports` without `where('reporterUid', '==', uid)`.
