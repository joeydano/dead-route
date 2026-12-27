# Dead Route · The harbor run

A storm has cut off the night shift. The relief ferry *Meridian* needs a working route into the basin by daybreak. Restore five stations on the waterfront. Each is a self-contained training fixture, even when visited out of order.

## What counts as a repair

Blood evaluates the current equipment and service state. Evidence is available in any order. Looking at a panel, reading a guide or typing a particular diagnostic never awards progress. A repair unlocks the exit. Reversing it before crossing closes that exit. Crossing records one completion for that visit. Replaying or changing stations restores that room's initial fault, position, hints, console history and draft. The chart retains completed stops in memory until the page reloads. It also permits direct practice at any station.

| Stop | Evidence available before leaving | Inference | Exit condition before crossing |
| --- | --- | --- | --- |
| 01 · The Silent Relay | Router plate .1, door controller on 192.168.20.15, `ip addr` and `ip route` show 192.168.10.20/24 via silent .254 | The connected route reaches .1. The default route strands traffic for a different /24. | The controller service is reachable via the forwarding router with a working return path. |
| 02 · False Bearing | Buoy plate names the new receiver at .42. A lookup gives .41. Both reply but the feed identifies .41 as an archive. | An A record names an IPv4 address. Receiving a ping reply says nothing about which application answered. | The tide name resolves to the receiver serving live observations. |
| 03 · Cold Start | Patch board labels A as auxiliary and B as the sensor. The last journal event reports missing readings. Unit status shows runtime and boot settings separately. | Repair the input first. Starting a service and arranging for it to start at boot are independent operations. | Sensor B connected, pump-watch running and enabled. |
| 04 · Paper Trail | Job ticket specifies read-only access to the manifest. Role descriptions and an effective access check reveal a write grant. | Permissions from assigned roles accumulate here. Adding a narrower role leaves broad permissions in place. | The sorter can read the manifest, cannot write it and has no stock permission. |
| 05 · First Light | Lens plate specifies V2. Inspection lists origin, prior checks and target optics. The isolated bench reports the candidate's result. | A trusted build can still be incompatible. Test the exact staged release before switching live traffic. | The live release meets origin, check and optical requirements after a successful bench test. |

## Two routes through each station

Walk through the open gate after each repair. The console accepts repeated whitespace. Text shown in backticks is submitted to the game only.

1. **Relay** · Inspect the rack and door. Compare `ip addr` with `ip route`. Try `ping 192.168.10.1` and `ping 192.168.20.15`. Run `ip route replace default via 192.168.10.1` and retry the controller. Or replace the gateway directly. The LAN router forwards through 192.168.20.1 and the controller returns through that interface.
2. **Tide** · Compare `dig +short tide.harbor.test`, `ping tide.harbor.test` and `feed status` with the buoy plate. Run `zone set tide.harbor.test A 192.168.30.42` and look up the name again. Or use the plate and update the record directly.
3. **Pumps** · Read `journalctl -u pump-watch`. Patch B at the board. Run `systemctl start pump-watch`, inspect `systemctl status pump-watch` and run `systemctl enable pump-watch`. Or patch B first and use `systemctl enable --now pump-watch`.
4. **Sorter** · Compare `access roles`, `access list sorter` and `access check sorter`. Run `access grant sorter reader` and check again. Run `access revoke sorter editor`. Or revoke editor first and then grant reader. The second order temporarily removes read access.
5. **Light** · Use `release list`, `release inspect r13` and `release stage r13`. Test it at the lens bench. Inspect and stage r14 instead. Retest, then `release promote r14`. Or go straight to `release stage r14`, use the bench and promote r14. Rolling back restores the incompatible live build.

## What the fixtures simplify

All required concepts, labels, command forms and hints are in the game. No prior shell experience or external reading is required. The field guide offers optional references. The console is a fixed grammar with simulated operator privileges and no process, device or network access.

- The relay shares one network configuration with its door. Its controller service is healthy. Ping represents one request and reply.
- The tide station has a single local zone, no recursive lookups, propagation delay or caches. The `zone` and `feed` tools belong to the game. Real DNS changes can remain invisible to some clients while cached entries expire.
- The pump unit is installable and its boot target is active on startup. The journal shows only the latest unit event. A missing sensor causes this specific service to fail. Other units may behave differently.
- The access tool models additive grants for one service identity. It has no deny rules, nesting, inheritance or delay.
- The release desk models supplied trust and check results. It runs no real build, verification or deployment. A bench compatibility test is a preflight check. A production canary would also serve limited live traffic and compare observed health before rollout.
