import React, { useCallback } from 'react';
import { Accordion, AccordionDetails, AccordionSummary, Checkbox, CheckboxProps, Container, FormControlLabel, styled, TextField, Typography } from '@mui/material';
import Grid from '@mui/material/Unstable_Grid2';
import { css } from "@mui/styled-engine";
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import { transientOptions } from "../../helpers/utils";
import useKanaGame, { KanaGameSetOptions, KanaGameOptions } from "./useKanaGame";
import KanaTables from "./KanaTable";

export interface Kana {
  char: string;
  katakana: boolean;
  dakuten: boolean;
  handakuten: boolean;
  youon: boolean;
  obsolete: boolean;
  extended: boolean;
  row: string;
  col: string;
  romaji: string[];
}

export default function KanaPage() {
  const {
    answer, setAnswer,
    results, submit,
    firstTime, failed,
    nextKana, validKana,
    options, setOptions,
  } = useKanaGame();
  
  const onAnswerChange = useCallback((ev: React.ChangeEvent<HTMLInputElement>) => setAnswer(ev.target.value), [setAnswer]);
  
  const onKeyDown = useCallback((ev: React.KeyboardEvent) => {
    if(ev.key === "Enter") {
      submit();
    }
  }, [submit]);
  
  return (
    <Container maxWidth="lg">
      <Accordion>
        <AccordionDetails>
          <Reading $firstTime={firstTime} $failed={failed}>{(firstTime || failed) && nextKana?.romaji[0]}</Reading>
          <KanaChar>{nextKana?.char || ""}</KanaChar>
          <AnswerInput variant="filled" hiddenLabel value={answer} onChange={onAnswerChange} onKeyDown={onKeyDown} />
        </AccordionDetails>
      </Accordion>
      
      <Accordion defaultExpanded>
        <AccordionSummary expandIcon={<ExpandMoreIcon />}>Settings</AccordionSummary>
        <AccordionDetails>
          <Grid container spacing={1} columns={{ xs: 1, md: 2, lg: 3 }}>
            <SettingsToggle active={options.hiragana} flag="hiragana" setOptions={setOptions}>
              Hiragana (あ, か, さ, た...)
            </SettingsToggle>
            <SettingsToggle active={options.katakana} flag="katakana" setOptions={setOptions}>
              Katakana (ア, カ, サ, タ...)
            </SettingsToggle>
            <SettingsToggle active={options.dakuten} flag="dakuten" setOptions={setOptions}>
              (Han)dakuten (が, ざ, だ, ぱ...)
            </SettingsToggle>
            <SettingsToggle active={options.youon} flag="youon" setOptions={setOptions}>
              Youon (きゃ, しゃ, ちゃ...)
            </SettingsToggle>
            <SettingsToggle active={options.extended} flag="extended" setOptions={setOptions}>
              Extended (ヴ, チェ, フィェ...) *
            </SettingsToggle>
            <SettingsToggle active={options.obsolete} flag="obsolete" setOptions={setOptions}>
              Obsolete (𛀁, ゐ, ゑ...) *
            </SettingsToggle>
            <SettingsToggle active={options.enterToEnter} flag="enterToEnter" setOptions={setOptions} xs={3}>
              Wait for Enter key
            </SettingsToggle>
          </Grid>
          <Note variant="subtitle2">* You probably don&apos;t want these</Note>
        </AccordionDetails>
      </Accordion>
      
      <Accordion>
        <AccordionSummary expandIcon={<ExpandMoreIcon />}>Stats</AccordionSummary>
        <AccordionDetails>
          Lorem ipsum dolor sit amet, consectetur adipiscing elit. Suspendisse
          malesuada lacus ex, sit amet blandit leo lobortis eget.
        </AccordionDetails>
      </Accordion>
      
      <Accordion>
        <AccordionSummary expandIcon={<ExpandMoreIcon />}>Tables</AccordionSummary>
        <AccordionDetails>
          <KanaTables results={results} validKana={validKana} nextKana={nextKana} />
        </AccordionDetails>
      </Accordion>
    </Container>
  );
}

interface SettingsTableProps extends CheckboxProps {
  children: React.ReactNode;
  active: boolean;
  flag: keyof KanaGameOptions;
  setOptions: KanaGameSetOptions;
  xs?: number;
}

function SettingsToggle({ children, active, flag, setOptions, xs, ...rest }: SettingsTableProps) {
  const onToggle = useCallback(() => setOptions(flag, x => !x), [flag, setOptions]);
  
  return (
    <Grid xs={xs ?? 1}>
      <FormControlLabel control={<Checkbox checked={active}
                                           onChange={onToggle}
                                           {...rest} />}
                        label={children} />
    </Grid>
  );
}

const AnswerInput = styled(TextField)`
  display: flex;
  margin: 4rem auto 3rem;
  max-width: 20em;
  
  input {
    text-align: center;
    font-size: 150%;
  }
`;

const Reading = styled("div", transientOptions)<{ $firstTime?: boolean; $failed?: boolean }>(({ theme, $firstTime, $failed }) => css`
  text-align: center;
  margin: 3rem 0 1rem;
  font-size: 3rem;
  line-height: 1;
  min-height: 1em;
  
  ${$firstTime && css`color: ${theme.palette.primary.main};`}
  ${$failed && css`color: ${theme.palette.error.main};`}
`);

const KanaChar = styled("div")`
  text-align: center;
  font-size: 6rem;
  line-height: 1;
  min-height: 1em;
`;

const Note = styled(Typography)`
  margin-top: 1em;
  font-style: italic;
`;
