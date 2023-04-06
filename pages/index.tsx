import Head from 'next/head'
import Link from 'next/link'
import { useState } from 'react'

export default function Home() {
  let [GameId,setGameId] = useState(Math.floor(Math.random() * 10000).toString());
  let [EnemyGameId,setEnemyGameId] = useState(Math.floor(Math.random() * 10000).toString());
  const handleChange = (event : any) => {
    setEnemyGameId(event.target.value);
  };
  return (
    <>
      <Head>
        <title>Bingo</title>
        <meta name="description" content="Bingo Game" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="icon" href="/favicon.ico" />
        </Head>
      <main className='main'>
        <Link href={`/${GameId}`}>Host Game</Link>
        <br></br>
        <input onChange={handleChange}></input>
        <Link href={{pathname: GameId, query: {enemy: EnemyGameId}}}>Join Game</Link>
      </main>
    </>
  )
}
