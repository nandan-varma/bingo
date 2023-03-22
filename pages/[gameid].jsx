import { useRouter } from 'next/router'
import BingoBoard from '../components/Bingo'
import getBoard from '../components/SeedBoard';
export async function getServerSideProps(context) {
  const  { gameid } = context.params;
  let data = getBoard(gameid);
  return {props : {data}}
}

export default function Game({data}) {
  const router = useRouter()
  const { gameid } = router.query;
  // console.log(data)
  return (
    <>
      <p>game id : {gameid}</p>
      <BingoBoard array={data}></BingoBoard>
    </>
  )
}