import Head from 'next/head';
import { useRouter } from 'next/router'
import BingoBoard from '../components/Bingo';
import getBoard from '../components/SeedBoard';
// import CreateConnection from '../components/Communication'
// import SendMessage from '../components/Communication'
import { createClient } from '@supabase/supabase-js';
import { CreateConnection, SendMessage, ToggleNumber } from '../components/Communication';
import { useState } from 'react';

export async function getServerSideProps(context) {
  const { gameid } = context.params;
  let data = getBoard(gameid);
  return { props: { data } }
}

export default function Game({ data }) {
  const router = useRouter()
  const { gameid } = router.query;
  let toggled=[];

  // let conn = CreateConnection(gameid,toggled);
  // SendMessage(conn,"Hello");
  // ToggleNumber(conn, 20);
  return (
    <>
    <title>{gameid}</title>
      {/* <Head><title>Bingo GameID:{gameid}</title></Head> */}
      <p>game id : {gameid}</p>
      {/* <p>player id : {playerid} </p> */}
      <BingoBoard array={data} toggled={toggled} select={console.log}></BingoBoard>
    </>
  )
}