# Architecture

#### MVVM style layering with Zustand
```text
Screen (view) -> Zustand store (ViewModel) -> Services (api/database/notifications)
```

#### Cache-then-network with SQLite
```text
On launch and tenant switch, show cached campaigns from SQLite immediately, then refresh from the network. On network failure, fall back to the cache and show an offline banner.
```
### Mock backend behind a real HTTP client
```text
`axios` with a custom adapter that simulates latency, drifting counters and offline errors. A typed `parseCampaign` validates every response.
```

### Health derived
```text
`getHealth()` in `utils/health.ts` is the only place the 20% rule lives. Failure rate is `failed / (sent + failed)`, so pending messages do not dilute it.
```

### AI Assistance
```text
Used Claude and chatgpt as a technical mentor for architecture reviews, file organization, and debugging guidance. Claude advised on separating concerns into clean layers (`types/`, `utils/`, `services/`, `store/`, `components/`, `screens/`). I set up the repository, structured the codebase, and maintained separation between UI and data logic. Claude generated realistic seed data (`mockData.ts`). I wired up the mock API adapter, integrated local persistence, and verified offline/online transitions on device.
```