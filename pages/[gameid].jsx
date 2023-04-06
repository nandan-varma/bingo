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
  let { gameid } = context.params;
  // if(context.query.enemy){
  let data = getBoard(gameid);
  let EnemyGameId = context.query.enemy;
  let EnemyData = getBoard(EnemyGameId);
  return { props: { data , EnemyData } }
  // }
  // else{
  //   // TODO: share link
  // }
  return { props: { data }}
}

export default function Game({ data , EnemyData }) {
  const router = useRouter()
  const { gameid } = router.query;
  let toggled=[];
  let EnemyToggled = [];

  // let conn = CreateConnection(gameid,toggled);
  // SendMessage(conn,"Hello");
  // ToggleNumber(conn, 20);
  return (
    <>
    <title>{gameid}</title>
    
      {/* <p>player id : {playerid} </p> */}
      <BingoBoard array={data} toggled={toggled} EnemyArray={EnemyData} EnemyToggled={EnemyToggled}></BingoBoard>
    </>
  )
}