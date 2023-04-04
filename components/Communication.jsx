import { createClient } from '@supabase/supabase-js';

export function CreateConnection(gameid,toggled) {
  const sup_client = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.NEXT_PUBLIC_SUPABASE_KEY);
  supabase.channel(gameid.toString())
  .on('broadcast', { event: 'supa' }, (payload) => { console.log(payload['payload']['num'])})
  .on('broadcast', { event: 'msg' }, (payload) => { console.log("message to server", payload) });
  
  return sup_channel;
}

export function SendMessage(channel, message) {
      channel.send({
        type: 'broadcast',
        event: 'msg',
        payload: { message },
      })
}
export function ToggleNumber(channel, number) {
      sup_client.channel('test').subscribe((status) => {
        if (status === 'SUBSCRIBED') {
          channel.send({
            type: 'broadcast',
            event: 'supa',
            payload: { num: number },
          })
        }
      })
    }
