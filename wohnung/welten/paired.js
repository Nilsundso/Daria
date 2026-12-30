// The static site never attempts to find a server. A local invitation from
// tools/wohnzimmer.py opts this one page into a same-origin WebSocket.
export function link({ url, connect = (u) => new WebSocket(u), world, onChange, onState }) {
  let socket,
    next = 0,
    status = 'offline',
    seat = -1,
    players = 0
  function state(value) {
    status = value
    onState({ status, seat, players })
  }
  function send(data) {
    if (socket?.readyState !== 1 || socket.bufferedAmount > 1000000) return false
    socket.send(JSON.stringify(data))
    return true
  }
  function start() {
    if (socket) return
    state('pending')
    const endpoint = new URL('/insel', url)
    endpoint.protocol = endpoint.protocol === 'https:' ? 'wss:' : 'ws:'
    try {
      socket = connect(endpoint.href)
    } catch {
      state('failed')
      return
    }
    socket.onopen = () => send({ type: 'join', tiles: world.tiles, lights: world.lights })
    socket.onmessage = (event) => {
      const data = JSON.parse(event.data)
      if (data.type === 'full') {
        state('full')
        return
      }
      if (data.type === 'ready') {
        seat = data.seat
        onChange(data)
        state('joined')
        return
      }
      if (status !== 'joined') return
      if (data.type === 'players') players = Object.keys(data.positions).length
      onChange(data)
      if (data.type === 'players') state('joined')
    }
    socket.onclose = () => {
      if (status !== 'full') state(seat < 0 ? 'failed' : 'lost')
    }
  }
  function update(p, t) {
    if (status === 'joined' && t >= next) {
      next = t + 0.08
      send({ type: 'pose', p })
    }
  }
  return {
    start,
    update,
    close: () => socket?.close(),
    change: (cells) => status === 'joined' && send({ type: 'edit', cells }),
    lights: () => status === 'joined' && send({ type: 'light' }),
    get status() {
      return status
    },
    get seat() {
      return seat
    },
    get players() {
      return players
    },
  }
}
