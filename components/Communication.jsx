const { createClient } = require('@supabase/supabase-js')

export default function CreateConnection(gameid){
    const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_KEY);

}

function SendMsg(gameid, supabaseClient , msg){
    supabaseClient
    .channel(gameid.toString())
    .on('broadcast', { event: 'supa' }, (payload) => console.log(payload))
    .subscribe()
}
