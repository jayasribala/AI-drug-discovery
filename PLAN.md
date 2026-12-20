# TrialWatch: project plan

A mobile app that monitors patients in a diabetes drug trial. **The system suggests, the doctor decides.**

> Demo only. Use made-up data. The medical limits below are a draft and need a doctor's approval.

## 1. Goal

- Collect dose, sugar and symptom data from patients.
- Show an emergency message at once when there is danger.
- Give the doctor a clear summary to decide on.
- Send de-identified findings back to the research team.

## 2. Users

| User | Does | Sees |
|---|---|---|
| Patient | Logs doses, sugar and symptoms | Own data |
| Doctor | Reviews alerts, records decisions | Own patients, not the treatment group |
| Safety board | Checks results by group | Unblinded data |
| Research team | Reviews trends, proposes changes | De-identified summaries |
| Admin | Manages accounts and trials | Settings and audit log |

## 3. Workflow

1. Patient gives consent and enrols.
2. Risk level is set from age, HbA1c and medical history.
3. Patient takes the drug and logs it.
4. App collects sugar, symptoms and (later) wearable and lab data.
5. Missing or odd data is sent back for follow-up.
6. Fixed rules check for an emergency. No AI is involved.
7. AI agents review adherence, safety and efficacy.
8. A report goes to the doctor.
9. Doctor continues, contacts the patient, or stops the drug per protocol.
10. Research feedback is reviewed. Changes need ethics and regulator approval.

## 4. Risk level

HbA1c (%):

| Age | Low | Medium | High |
|---|---|---|---|
| 30-40 | below 7.0 | 7.0-8.0 | above 8.0 |
| 41-60 | below 7.0 | 7.0-8.5 | above 8.5 |
| Above 60 | below 7.5 | 7.5-8.5 | above 8.5 |

- **Set to High:** heart disease, stroke, kidney disease, eye or nerve damage, foot ulcer, severe low sugar in the past year.
- **Raise one level (once):** diabetes over 10 years, on insulin, high BP, high cholesterol, obesity.

## 5. Emergency rules

| Trigger | Action |
|---|---|
| Sugar below 54 mg/dL | Call 108 |
| Sugar 54-69 | Take 15 g fast sugar, check again in 15 minutes |
| Sugar above 300 | Call doctor now; with nausea, call 108 |
| Chest pain, trouble breathing, fainting, fits, swollen face or throat, confusion | Call 108, do not take another dose |

## 6. AI agents

| Agent | Job |
|---|---|
| Coordinator | Runs the steps in order (code, no AI) |
| Adherence | Explains missed-dose patterns |
| Safety | Reads symptom text for side effects |
| Efficacy | Summarises results, restricted to the safety board |
| Reporting | Writes the doctor's summary and cites the readings |

## 7. Technology

| Part | Now | Later |
|---|---|---|
| App | HTML, CSS, JavaScript (installable web app) | Next.js and TypeScript |
| Data | Stored on the phone | PostgreSQL with role-based login |
| AI | None | Claude API with structured outputs |
| Alerts | On screen only | Push and SMS to doctor and backup doctor |

## 8. Phases

- [x] Screen design: patient, emergency, doctor
- [x] Demo app: dose, sugar and symptom entry
- [x] Risk level and emergency rules, with tests
- [ ] Doctor approval of the medical limits
- [ ] Server, database and logins
- [ ] Real alerts to the doctor, with backup escalation
- [ ] Missed-dose and missing-data reminders
- [ ] AI agents: adherence, safety, reporting
- [ ] Efficacy and research views, with blinding
- [ ] Wearable and lab connections

## 9. Before real patients

- Ethics committee and regulator approval (in India, check CDSCO rules and the DPDP Act).
- Patient consent, encryption and de-identification.
- A data agreement with any AI or cloud provider that handles health data.
- Audit trail and documented testing.
- Serious adverse events reported on time (in India, generally within 24 hours by the investigator).
- A printed emergency card for every patient, in case the app or network fails.

## 10. Run the demo

```powershell
node server.js
```

Open `http://localhost:3006`. Run the rule tests with:

```powershell
node --test rules.test.mjs
```
