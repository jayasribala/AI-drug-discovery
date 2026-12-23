# Mentor tracker: project plan

An app where students send a short daily project update and their mentor sees who needs help. **AI summarises, the mentor decides.**

> Based on the "Mentor tracker app screens" design. Status rules, timings and technology below are proposals to confirm. Use made-up data until the college approves real data.

## 1. Goal

- Let a student send an update in about 1 minute.
- Show the mentor, each day, who is on track and who needs attention.
- Keep a record of updates, blockers and mentor remarks.
- Prepare a placement report from that record.

## 2. Users

| User | Does | Sees |
|---|---|---|
| Student (mentee) | Sends daily updates and proof | Own project, status and remarks |
| Mentor | Reviews status, sends remarks, calls | Own mentees only (about 20) |
| Coordinator (later) | Assigns mentees to mentors | All groups, placement reports |

## 3. Workflow

1. Mentor's group is set up with each student's project.
2. Student gets a reminder to update by 8 pm.
3. Student sends: what was finished, what is next, any blocker, proof link.
4. Fixed rules set the status to Green, Amber or Red.
5. Mentor opens the dashboard and sees Red first, then Amber.
6. Mentor reads the history and AI summary, then sends a remark or calls.
7. Student sees the remark on the home screen.
8. Mentor reviews the project every Friday.

## 4. Screens

| Screen | Content |
|---|---|
| Student home | Reminder, project, next review, updates this week, mentor remark |
| Daily update | Finished, next, blocker, proof link |
| Mentor dashboard | Green, Amber and Red counts, list needing attention, placement report |
| Student detail | AI summary, update history, remark box, call button |

## 5. Status rules

Fixed rules, no AI. If more than one applies, the worst colour wins.

| Status | When |
|---|---|
| Red: No reply | No update after 2 reminders |
| Red: Stuck | Update reports a blocker |
| Amber: No proof | Update has no link or file |
| Amber: No change | Same status for 4 days |
| Green | Update sent with proof and no blocker |

## 6. AI summary

- Input: one student's recent updates.
- Output: what is done, what is blocked, what help is needed.
- The mentor checks it before sharing.
- AI does not set the status, grade students or send messages.
- If AI is unavailable, the mentor still sees the raw updates.

## 7. Data

| Record | Fields |
|---|---|
| User | Name, role, year, department, phone |
| Project | Title, student, mentor, next review date |
| Update | Date, finished, next, blocker, proof link |
| Remark | Date, mentor, text |
| Reminder | Date, student |

## 8. Technology

| Part | Choice |
|---|---|
| App | Next.js and TypeScript, installable on phones |
| Data and login | PostgreSQL with role-based access (for example Supabase) |
| Reminders | Scheduled job and push notification |
| AI | Claude API with structured output |
| Hosting | Vercel |

## 9. Phases

- [x] Screen design
- [ ] Demo app: four screens with made-up data
- [ ] Status rules, with tests
- [ ] Database and logins
- [ ] Reminders
- [ ] AI summary
- [ ] Placement report
- [ ] Trial with one mentor group

## 10. Done when

- A student sends an update in about 1 minute.
- The dashboard counts match the status rules.
- A student cannot open another student's data.
- A mentor cannot open another mentor's group.

## 11. Before real students

- College approval and student consent (check the DPDP Act).
- Tell students that updates are summarised by AI.
- Decide how long records are kept.
- Do not send phone numbers to the AI service.

## 12. To confirm

- Are the 8 pm deadline, 2 reminders and 4-day limit right?
- Are updates needed on weekends and holidays?
- What goes in the placement report?
