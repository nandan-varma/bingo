import Head from 'next/head'
import Link from 'next/link'
import { useState } from 'react'

export function NewGame(){
  return Math.floor(Math.random() * 1000000).toString()
}
export default function Home() {
  let [GameId,setGameId] = useState(NewGame());
  const handleChange = (event : any) => {
    setGameId(event.target.value);
  };
  return (
    <>
      <Head>
        <title>Bingo</title>
        <meta name="description" content="Bingo Game" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="icon" href="/favicon.ico" />
        <link rel="stylesheet" href="https://unpkg.com/@picocss/pico@1.*/css/pico.min.css"></link>      </Head>
      <main className='main'>
        <Link href={`/${GameId}`}>Host Game</Link>
        <br></br>
        <input defaultValue={GameId} onChange={handleChange}></input>
        <Link href={`/${GameId}`}>Join Game</Link>
      </main>
    </>
  )
}
