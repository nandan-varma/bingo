import { useState } from "react";

export function BingoCount({ number , EnemyNumber }) {
  const [strikes, setStrikes] = useState([]);


  const letters = ["B", "I", "N", "G", "O"];
  const strikeCount = Math.min(letters.length, number);
  if(EnemyNumber == 5){
    return <span>Enemy Won</span>
  }
  if(number == 5){
    return <span>You Won</span>
  }
  return (
    <div>
      {letters.map((letter, index) => (
        <span
          key={index}
          style={{ textDecoration: strikes.includes(index) ? "line-through" : "none" }}
          className={strikeCount > index ? "letter done" : "letter not-done"}
        >
          { letter }
        </span>
      ))}
    </div>
  );
}