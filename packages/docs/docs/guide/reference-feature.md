# Reference feature: mission lifecycle

This reference demonstrates architectural seams for a capability that creates, reads and transitions a mission. It is a pattern demonstration, not a drop-in framework starter or a claim that every application needs the same aggregate.

## Use case and invariant

A mission has an identifier, an owning account, a title and a lifecycle state. Only its owner may transition it. A completed mission cannot be completed again or moved back to an active state through this use case. The invariant is enforced by domain/application behavior, not by a client-side button state.

## Suggested layout

```text
features/missions/
  domain/
    mission.ts
    mission.test.ts
  application/
    ports/mission-repository.ts
    create-mission.ts
    transition-mission.ts
    transition-mission.test.ts
  infrastructure/
    drizzle-mission-repository.ts
  transport/
    mission.routes.ts
    mission.schemas.ts
    mission.dto.ts
    mission.routes.test.ts
  index.ts
```

The feature's public entry point exports only the route registration or application operations intended for composition. Another feature must not import `drizzle-mission-repository.ts` directly.

## Domain

The domain model can be framework-independent:

```ts
export type MissionStatus = 'active' | 'completed'

export interface Mission {
  id: string
  ownerId: string
  title: string
  status: MissionStatus
}

export type MissionTransitionResult =
  | { ok: true; mission: Mission }
  | { ok: false; reason: 'already-completed' }

export function completeMission(mission: Mission): MissionTransitionResult {
  if (mission.status === 'completed') {
    return { ok: false, reason: 'already-completed' }
  }

  return { ok: true, mission: { ...mission, status: 'completed' } }
}
```

A production implementation may use branded identifiers or richer domain types. The important property is that the rule is executable without Elysia, Drizzle or React.

## Application port and use case

The port expresses the capability needed by the use case; it does not expose a Drizzle query builder:

```ts
export interface MissionRepository {
  findById(id: string): Promise<Mission | null>
  save(mission: Mission): Promise<void>
}

export interface Actor {
  accountId: string
}

export type TransitionMissionResult =
  | { ok: true; mission: Mission }
  | { ok: false; reason: 'not-found' | 'forbidden' | 'already-completed' }

export async function completeOwnedMission(
  actor: Actor,
  id: string,
  missions: MissionRepository,
): Promise<TransitionMissionResult> {
  const mission = await missions.findById(id)
  if (!mission) return { ok: false, reason: 'not-found' }
  if (mission.ownerId !== actor.accountId) return { ok: false, reason: 'forbidden' }

  const transition = completeMission(mission)
  if (!transition.ok) return transition

  await missions.save(transition.mission)
  return { ok: true, mission: transition.mission }
}
```

For concurrent updates, production persistence must prevent lost updates (for example with an optimistic version column or a conditional update). A read-then-write example without concurrency control is not sufficient for a high-contention lifecycle.

## Transport contract

The Elysia adapter validates route parameters and authenticated context at runtime. It invokes the use case and maps the domain result to a deliberate DTO. Never return the persistence record directly.

A route's authorization declaration must identify the action and mission scope. The use case still checks ownership: route authentication alone does not establish object permission. Unknown identity and policy failures are denied.

## Infrastructure

The Drizzle adapter maps database rows to domain values and implements the repository port. It owns SQL, table definitions and persistence-specific concurrency control. The application layer does not import it; the composition root wires the adapter into the route/use-case factory.

## Required verification

| Test | Expected evidence |
|---|---|
| Domain: active mission completed | returns completed mission |
| Domain: already-completed mission | rejects transition |
| Use case: owner completes mission | save is called once |
| Use case: another account attempts completion | forbidden; save is not called |
| Use case: missing mission | not-found; save is not called |
| Use case: persistence conflict/concurrent transition | conflict or retry policy is explicit; no lost update |
| Route: missing identity | denied |
| Route: malformed ID/body | validation error; use case not called |
| Route: non-owner | denied without leaking protected data |
| Integration: database persistence | committed state matches DTO and audit semantics |

The sample omits concrete schema, Elysia registration syntax, session middleware, HTTP status mapping, audit logging and transaction implementation because those choices depend on the target application's existing conventions and versions. These are implementation obligations, not permission to assume them away.
