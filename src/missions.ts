import type { Station } from './simulation.ts'

export type Clue = readonly [label: string, message: string, detail: string]
type Node = readonly [device: string, value: string, second?: string]
type Mission = {
  title: string
  skill: string
  terminal: string
  objective: string
  status: [label: string, subject: string, locked: string, ready: string]
  intro: string
  rack: Clue
  door: Clue
  hints: [string, string, string]
  result: string
  diagram: [Node, Node, Node]
  lesson: string
  radio: string
}

export const missions: Record<Station, Mission> = {
  1: {
    title: 'The Silent Relay',
    skill: 'Default routes',
    terminal: 'relay-01',
    objective: 'Restore contact with the door controller',
    status: ['Controller', '192.168.20.15', 'OFFLINE', 'ONLINE'],
    intro: 'The door shares this console’s network settings.\nTraffic to other networks uses the default gateway.',
    rack: ['Router rack', 'LAN router · 192.168.10.1/24',
      'On a /24, addresses with the same first three numbers are on the same network.'],
    door: ['Security door', 'Authorization offline · controller 192.168.20.15',
      'Check the route to this address at the maintenance console.'],
    hints: [
      'Compare the address on the rack with the controller address. Which one shares your /24?',
      'Try pinging each device. Check which next hop ip route uses for remote traffic.',
      'Use ip route replace default via 192.168.10.1, then check the controller again.',
    ],
    result: 'Relay restored',
    diagram: [['Console', '192.168.10.20'], ['Router', '192.168.10.1', '192.168.20.1'], ['Controller', '192.168.20.15']],
    lesson: 'The console could reach the router directly because both were on 192.168.10.0/24. Traffic to 192.168.20.15 needed a gateway. The old gateway never answered. The router at 192.168.10.1 forwarded the request and the controller had a route back.',
    radio: 'Meridian calling. We hear you now. The harbor is sending yesterday’s tide readings.',
  },
  2: {
    title: 'False Bearing',
    skill: 'DNS records',
    terminal: 'tide-02',
    objective: 'Restore live tide readings for Meridian',
    status: ['Tide feed', 'tide.harbor.test', 'NO LIVE DATA', 'LIVE'],
    intro: 'Meridian needs the tide before entering the basin.\nCheck the name against the buoy plate on the right.',
    rack: ['Buoy receiver · field replacement', 'Live tide receiver · 192.168.30.42',
      'The old receiver at .41 now serves the archive. Both devices still answer a ping.'],
    door: ['Flood gate', 'Waiting for live observations from tide.harbor.test',
      'At the console, use feed status to see which service the name reaches.'],
    hints: [
      'A ping reply could come from the wrong machine. Try feed status to see what the ferry receives.',
      'Compare dig +short tide.harbor.test with the new receiver’s address on the buoy plate.',
      'Use zone set tide.harbor.test A 192.168.30.42 at the console. Then check feed status.',
    ],
    result: 'Tide feed restored',
    diagram: [['Name', 'tide.harbor.test'], ['A record', '192.168.30.42'], ['Receiver', 'Live tide']],
    lesson: 'The name still pointed at .41. That machine answered pings but only served the archive. You changed the DNS A record to the address of the new receiver. The ferry can now use the same name to read the live tide.',
    radio: 'Four meters and rising. We can make the basin if the pumps hold.',
  },
  3: {
    title: 'Cold Start',
    skill: 'Service recovery',
    terminal: 'pump-03',
    objective: 'Restore pump monitoring now and at boot',
    status: ['Monitor', 'pump-watch.service', 'NOT READY', 'READY'],
    intro: 'A power cut stopped the pump monitor. Restore its\nsensor input, run the unit and enable it for future boots.',
    rack: ['Patch board', 'Pump telemetry · choose an input',
      'A carries auxiliary power data. B carries readings from the pump sensor.'],
    door: ['Pump interlock', 'The monitor must run now and after the next boot.',
      'Check systemctl status pump-watch and read its latest journal event.'],
    hints: [
      'Read journalctl -u pump-watch at the console. A failed unit can have a physical cause.',
      'Connect sensor B at the patch board. Starting the service fixes this boot. Enabling it covers future boots.',
      'At the board choose B, then run systemctl enable --now pump-watch at the console.',
    ],
    result: 'Pumps reporting',
    diagram: [['Input B', 'Sensor'], ['pump-watch', 'Running'], ['Next boot', 'Enabled']],
    lesson: 'The monitor failed because it had no pump readings. Connecting the sensor removed the cause. Starting the service restored readings now. Enabling it scheduled a start on future boots. The --now option did both if you used it.',
    radio: 'Pressure steady. We’ve got a berth. Can your sorter clear the relief cargo?',
  },
  4: {
    title: 'Paper Trail',
    skill: 'Least privilege',
    terminal: 'cargo-04',
    objective: 'Limit the sorter to reading the manifest',
    status: ['Cargo audit', 'sorter', 'HOLD', 'CLEAR'],
    intro: 'The sorter inherited a dispatcher’s role. Check the\njob ticket and compare its duties with access check sorter.',
    rack: ['Job ticket · sorter', 'Read the shipping manifest. No other access.',
      'The dispatcher edits the manifest. The stockroom handles inventory. Keep those duties separate.'],
    door: ['Cargo audit', 'Hold · permissions do not match the job ticket.',
      'Check all roles assigned to sorter. Each one adds to the permissions it already has.'],
    hints: [
      'Compare the job ticket with access check sorter. Which permission goes beyond this job?',
      'Compare access roles with access list sorter. A narrower role alone cannot remove existing access.',
      'Run access grant sorter reader and access revoke sorter editor. If you added stock, revoke that role too.',
    ],
    result: 'Cargo cleared',
    diagram: [['Identity', 'sorter'], ['Only role', 'reader'], ['Permission', 'manifest.read']],
    lesson: 'The editor role let the sorter change a manifest it only needed to read. Here, roles add their permissions together. Giving it reader and removing every extra grant lets the sorter do its job while limiting what a mistake could change.',
    radio: 'Crates are on the belt. There’s one last problem. We can’t see the harbor light.',
  },
  5: {
    title: 'First Light',
    skill: 'Safe releases',
    terminal: 'light-05',
    objective: 'Test and activate a safe beacon release',
    status: ['Beacon', 'V2 lens', 'DARK', 'ON AIR'],
    intro: 'The beacon has a new V2 lens. Inspect the builds,\nstage one here, test at the lens, then promote it here.',
    rack: ['Lens bench · V2 optics', 'Test the staged release',
      'This isolated bench checks flash timing without touching the live beacon.'],
    door: ['Lookout gate', 'Waiting for the V2 harbor light.',
      'The release needs verified origin, passing checks and a successful test on this lens.'],
    hints: [
      'Use release list and release inspect r13. Look for verified origin, passed checks and V2 optics.',
      'Stage a matching build, walk to the lens bench and press E. Only that exact tested build can go live.',
      'Use release stage r14. Test it at the V2 lens with E. Return and use release promote r14.',
    ],
    result: 'Beacon online',
    diagram: [['Build', 'r14'], ['Lens test', 'V2 passed'], ['Live', 'r14']],
    lesson: 'The previous build targeted V1 optics. Even a build with a verified origin and passing checks can fail on different hardware. You staged r14 away from the live light, tested it on a V2 lens and promoted that same release.',
    radio: 'Light in sight. Meridian turning toward the breakwater.',
  },
}

export const numberOf = (id: Station) => String(id).padStart(2, '0')
