Coordinate the one-time Distributed Key Generation (DKG) ceremony with your fellow guardians out of band (a group call works well).

## Documentation

- [Fedimint deployment guide](https://github.com/fedimint/fedimint/blob/master/docs/deploying.md) — the upstream federation setup guide.

## What you get on StartOS

- A **Guardian Interface** web UI that walks you through federation setup on first launch and becomes your Guardian Dashboard once the federation is running.
- A choice of Bitcoin backend: a locally installed **Bitcoin** node (recommended), or a remote **Esplora** API. The backend is set before the service starts.
- A `fedimintd` daemon that participates in your federation's consensus once setup is complete.

## Getting set up

Before the service can start, you must tell it where to get Bitcoin data and set the password that protects the dashboard. After install, StartOS posts two critical tasks:

1. Run the **Bitcoin Configuration** task. Pick either:
   - **Local node (recommended)** — uses the Bitcoin dependency. Install Bitcoin first if you haven't; the guardian will read its cookie automatically. If the guardian's **Bitcoin Connection** check asks you to update Bitcoin, install Bitcoin's update; the guardian starts on its own once it is done.
   - **Esplora** — point at an Esplora API (defaults to `https://mempool.space/api`).
2. Run the **Set Guardian Password** task. It generates a password and shows it once — copy it somewhere safe before closing the result.
3. Start the service and open the **Guardian Interface**, signing in with that password.
4. On each Guardian Interface, choose **Start new Federation** and enter your guardian name. Check the Fedimint versions shown on the setup screens: the major and minor numbers and any vendor suffix (the part after `+`) must match. This package uses the upstream build with no vendor suffix. Patch versions and StartOS package revisions can differ.
5. Have exactly one guardian select **Set the global config** and choose the federation name and total number of guardians. A group federation needs at least four; the one-guardian option is for testing. Each guardian clicks **Confirm** to generate their setup code.
6. Share your setup code with every other guardian and use **Add Guardian** to enter each of their codes in your own interface.
7. Once all codes are entered, each guardian clicks **Confirm** to start DKG. The Guardian Dashboard appears when setup finishes.
8. Copy the federation **Invite Code** from the dashboard and share it with the users who will join your federation.

> Peer connections use Iroh, separately from the Guardian Interface. You do not need to publish the dashboard for other guardians to connect.

## Using Fedimint Guardian

### Guardian Interface

After setup, the Guardian Interface is your dashboard for federation operations: monitoring consensus, viewing federation balances, managing module configuration, and recovering or rotating your guardian credentials. Sign in with the password from the **Set Guardian Password** action.

### Actions

- **Bitcoin Configuration** — switch between a local Bitcoin node and a remote Esplora API at any time. Re-run this if you initially picked Esplora and later install Bitcoin (or vice versa).
- **Set Guardian Password** — generate the password used to sign in to the Guardian Dashboard, and show it once. Run it again to replace a password you have lost or want to change; StartOS asks you to confirm first, since the old password stops working, and a running guardian restarts to pick the new one up.
