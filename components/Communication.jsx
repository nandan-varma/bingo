import { createClient } from '@supabase/supabase-js';

export function CreateConnection(gameid,toggled) {
  const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.NEXT_PUBLIC_SUPABASE_KEY);
  const channel = supabase.channel(gameid.toString());
  channel.on('broadcast', { event: 'supa' }, (payload) => { console.log(payload['payload']['num'])});
  channel.on('broadcast', { event: 'msg' }, (payload) => { console.log("message to server", payload) });

  return channel;
}

export function SendMessage(channel, message) {
  channel.subscribe((status) => {
    if (status === 'SUBSCRIBED') {
      channel.send({
        type: 'broadcast',
        event: 'msg',
        payload: { msg: message },
      })
    }
  })
}
export function ToggleNumber(channel, number) {
  channel.subscribe((status) => {
    if (status === 'SUBSCRIBED') {
      channel.send({
        type: 'broadcast',
        event: 'supa',
        payload: { num: number },
      })
    }
  })
}
