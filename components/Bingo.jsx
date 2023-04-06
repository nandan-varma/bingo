import React, { useState, useEffect, useRef } from "react";
import { findDOMNode } from "react-dom";
import {BingoCount} from '../components/Bingo-count'

export function countLines(arr) {
  const rowCount = [0, 0, 0, 0, 0];
  const colCount = [0, 0, 0, 0, 0];
  const diagCount = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
  const antiDiagCount = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
  let count = 0;

  for (let i = 0; i < arr.length; i++) {
    const [x, y] = arr[i];
    rowCount[x]++;
    colCount[y]++;
    diagCount[x - y + 4]++;
    antiDiagCount[x + y]++;
  }

  for (let i = 0; i < 5; i++) {
    if (rowCount[i] >= 5) count++;
    if (colCount[i] >= 5) count++;
  }

  for (let i = 0; i < 11; i++) {
    if (diagCount[i] >= 5) count++;
    if (antiDiagCount[i] >= 5) count++;
  }

  return count;
}
// thanks stackoverflow
export function indexOf2d(arr, val) {
  for (var i = 0; i < arr.length; i++) {
    for (var j = 0; j < arr[i].length; j++) {
      if (arr[i][j] === val) {
        return [i,j];
        break;
      }
    }
  }
}
// A React component that takes an id and generates a table with random numbers based on id
const BingoBoard = ({ array, toggled, EnemyArray, EnemyToggled }) => {
  let [count,setCount] = useState(0);
  let [EnemyCount,setEnemyCount] = useState(0);
  function toggleChecked(index) {
    // toggled.push(index);
    toggleArr(toggled,index)
    toggleArr(EnemyToggled,indexOf2d(EnemyArray,array[index[0]][index[1]]))
    setCount(countLines(toggled));
    setEnemyCount(countLines(EnemyToggled));
    // select(rowIndex*10+columnIndex);
    // console.log(countLines(toggled));
  }
  function toggleArr(arr , index){
    arr.push(index);
  }

    
  // Render the table using Material UI components
  return (
    <>
    <BingoCount number={count} EnemyNumber={EnemyCount}></BingoCount>
      <table className="game-table">
        <tbody>
          {array.map((row, rowIndex) => (
            <tr key={rowIndex}>
              {row.map((cell, columnIndex) => (
                <td className="game-border" key={columnIndex}>
                  <button onClick={() => { toggleChecked([rowIndex, columnIndex]); 
                    event.target.classList.add('checked') }}
                    className={(toggled.includes([rowIndex, columnIndex])) ? "game-block checked" : "game-block"}>
                      {cell}
                      </button>
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
};

export default BingoBoard;