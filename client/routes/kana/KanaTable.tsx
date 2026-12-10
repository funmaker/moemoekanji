import React, { useMemo } from "react";
import { Paper, styled } from "@mui/material";
import { css } from "@mui/styled-engine";
import { transientOptions } from "../../helpers/utils";
import kanaList from "../../helpers/kana.json";
import { Kana } from "./KanaPage";
import { KanaGameResults } from "./useKanaGame";

const kanaTable1 = precomputeTable(kanaList.filter(kana => !kana.katakana && !kana.youon && !kana.extended));
const kanaTable2 = precomputeTable(kanaList.filter(kana => !kana.katakana &&  kana.youon && !kana.extended));
const kanaTable3 = precomputeTable(kanaList.filter(kana =>  kana.katakana && !kana.youon && !kana.extended));
const kanaTable4 = precomputeTable(kanaList.filter(kana =>  kana.katakana &&  kana.youon && !kana.extended));
const kanaTable5 = precomputeTable(kanaList.filter(kana =>  kana.extended).slice(0, 38));
const kanaTable6 = precomputeTable(kanaList.filter(kana =>  kana.extended).slice(38, 66));
const kanaTable7 = precomputeTable(kanaList.filter(kana =>  kana.extended).slice(66));

interface KanaTablesProps {
  results: KanaGameResults;
  validKana: Kana[];
  nextKana?: Kana | null;
}

export default function KanaTables({ results, validKana, nextKana }: KanaTablesProps) {
  return (
    <>
      <KanaTable results={results} validKana={validKana} nextKana={nextKana} {...kanaTable1} />
      <KanaTable results={results} validKana={validKana} nextKana={nextKana} {...kanaTable2} />
      <KanaTable results={results} validKana={validKana} nextKana={nextKana} {...kanaTable3} />
      <KanaTable results={results} validKana={validKana} nextKana={nextKana} {...kanaTable4} />
      <KanaTable results={results} validKana={validKana} nextKana={nextKana} {...kanaTable5} />
      <KanaTable results={results} validKana={validKana} nextKana={nextKana} {...kanaTable6} />
      <KanaTable results={results} validKana={validKana} nextKana={nextKana} {...kanaTable7} />
    </>
  );
}

interface KanaTableProps {
  rows: string[];
  cols: string[];
  cells: Array<Array<Kana | null>>;
  results: KanaGameResults;
  validKana: Kana[];
  nextKana?: Kana | null;
}

export function KanaTable({ results, validKana, rows, cols, cells, nextKana }: KanaTableProps) {
  const { rowsEnabled, colsEnabled } = useMemo(() => {
    const enabledKana = new Set(validKana);
    
    return {
      rowsEnabled: rows.map((row, rowId) => cells.some(colCells => colCells[rowId] && enabledKana.has(colCells[rowId]))),
      colsEnabled: cols.map((col, colId) => cells[colId].some(cell => cell && enabledKana.has(cell))),
    };
  }, [cells, cols, rows, validKana]);
  
  if(rowsEnabled.every(x => !x) || colsEnabled.every(x => !x)) return null;
  
  return (
    <Table component="table" elevation={4}>
      <thead>
        <tr>
          <th></th>
          {rows.map((row, rowId) => rowsEnabled[rowId] && <th key={row}>{row}</th>)}
        </tr>
      </thead>
      <tbody>
        {cols.map((col, colId) => colsEnabled[colId] && (
          <tr key={col}>
            <td>
              {col}
            </td>
            {rows.map((row, rowId) => rowsEnabled[rowId] && <KanaCell key={row} kana={cells[colId][rowId]} results={results} validKana={validKana} nextKana={nextKana} />)}
          </tr>
        ))}
      </tbody>
    </Table>
  );
}

interface KanaCellProps {
  kana?: Kana | null;
  nextKana?: Kana | null;
  results: KanaGameResults;
  validKana: Kana[];
}

function KanaCell({ kana, nextKana, results, validKana }: KanaCellProps) {
  const result = kana && results[kana.char];
  const firstTime = (!result || result.history.length === 0) && !!kana && kana === nextKana;
  const disabled = !kana || !validKana.includes(kana);
  
  return (
    <StyledKanaCell $firstTime={firstTime} $perfect={result?.score === 1} $score={result?.score} $disabled={disabled}>
      {kana?.char}
    </StyledKanaCell>
  );
}

function precomputeTable(kana: Kana[]): Pick<KanaTableProps, "cols" | "rows" | "cells"> {
  const rows = [...new Set(kana.map(kana => kana.row))];
  const cols = ["a", "i", "u", "e", "o"].filter(col => kana.some(kana => kana.col === col));
  const cells = cols.map(col => rows.map(row => kana.find(kana => kana.col === col && kana.row === row) || null));
  
  return {
    rows,
    cols,
    cells,
  };
}

const Table = styled(Paper)(({ theme }) => css`
  margin-bottom: 1rem;
  overflow: hidden;
  width: 100%;
  border-spacing: 0;
  border-radius: 0.5rem;
  
  th:first-child { border-top-left-radius: 0.5rem; }
  th:last-child { border-top-right-radius: 0.5rem; }
  tbody tr:last-child td:first-child { border-bottom-left-radius: 0.5rem; }
  tbody tr:last-child td:last-child { border-bottom-right-radius: 0.5rem; }
  
  th, td {
    border: 1px solid ${theme.palette.divider};
    width: 0;
    padding: 0.4em 0.2em;
    text-align: center;
    
    ${theme.breakpoints.down("lg")} {
      font-size: 75%;
      padding: 0.2em;
    }
  }
  
  th:not(:first-child), td:not(:first-child) {
    border-left: none;
  }
  
  tr td {
    border-top: none;
  }
  
  td:first-child, th:first-child {
    width: 1%;
    padding: 0.4em 0.8em;
  }
  
  th, td:first-child {
    font-weight: bold;
  }
  
  td:not(:first-child) {
    background-color: ${theme.palette.background.paper};
  }
`) as typeof Paper;

const StyledKanaCell = styled("td", transientOptions)<{
  $firstTime?: boolean;
  $perfect?: boolean;
  $score?: number;
  $disabled?: boolean;
}>(({ theme, $firstTime, $perfect, $score, $disabled }) => css`
  ${$disabled && css`
    opacity: 0.25;
  `};
  
  ${$firstTime && css`
    color: ${theme.palette.primary.main};
  `};
  
  ${$score !== undefined && css`
    color: hsl(${$score * 100},100%,45%);
  `};
  
  ${$perfect && css`
    color: black;
    background-color: #e6a518 !important;
    font-weight: bold;
  `};
`);
