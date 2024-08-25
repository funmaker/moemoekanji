import React, { useCallback, useMemo, useState } from 'react';
import { Accordion, AccordionDetails, AccordionSummary, Button, Checkbox, CheckboxProps, Container, Divider, FormControlLabel, InputLabel, Slider, SliderProps, styled, TextField, Typography } from '@mui/material';
import { css } from "@mui/styled-engine";
import Grid from '@mui/material/Unstable_Grid2';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import { transientOptions } from "../../helpers/utils";
import useOpen from "../../hooks/useOpen";
import ConfirmDialog from "../../components/ConfirmDialog";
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
    results, submit, resetProgress,
    firstTime, failed,
    nextKana, validKana,
    options, setOptions,
  } = useKanaGame();
  
  const { open: resetOpen, onOpen: onResetOpen, onClose: onResetClose } = useOpen();
  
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
            <OptionsToggle value={options.hiragana} flag="hiragana" setOptions={setOptions} label="Hiragana (あ, か, さ, た...)" />
            <OptionsToggle value={options.katakana} flag="katakana" setOptions={setOptions} label="Katakana (ア, カ, サ, タ...)" />
            <OptionsToggle value={options.dakuten} flag="dakuten" setOptions={setOptions} label="(Han)dakuten (が, ざ, だ, ぱ...)" />
            <OptionsToggle value={options.youon} flag="youon" setOptions={setOptions} label="Youon (きゃ, しゃ, ちゃ...)" />
            <OptionsToggle value={options.extended} flag="extended" setOptions={setOptions} label="Extended (ヴ, チェ, フィェ...) *" />
            <OptionsToggle value={options.obsolete} flag="obsolete" setOptions={setOptions} label="Obsolete (𛀁, ゐ, ゑ...) *" />
            <OptionsToggle value={options.enterToEnter} flag="enterToEnter" setOptions={setOptions} label="Wait for Enter" />
          </Grid>
          <Note variant="body2">* You probably don&apos;t want these</Note>
          <PaddedDivider />
          <OptionsSlider flag="refreshChance" setOptions={setOptions}
                         label="Randomness" leftLabel="Less random revisions" rightLabel="More random revisions"
                         value={options.refreshChance} min={0} max={1} step={0.01} />
          <OptionsSlider flag="difficulty" setOptions={setOptions}
                         label="Difficulty" leftLabel="More repetitions" rightLabel="More new characters"
                         value={options.difficulty} min={0.1} max={10} step={0.02} log />
          <OptionsSlider flag="historyLen" setOptions={setOptions}
                         label="History Length" leftLabel="Faster completion" rightLabel="More repetitions"
                         value={options.historyLen} min={1} max={30} step={1} valueLabelDisplay="auto" />
          <PaddedDivider />
          <Button variant="text" color="error" onClick={onResetOpen}>Reset Progress</Button>
          <ConfirmDialog header="Reset Progress?"
                         content="Are you sure you want to reset your progress?"
                         open={resetOpen} onClose={onResetClose} onConfirm={resetProgress} />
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

interface OptionsToggleProps extends CheckboxProps {
  label: React.ReactNode;
  value: boolean;
  flag: keyof KanaGameOptions;
  setOptions: KanaGameSetOptions;
  xs?: number;
}

function OptionsToggle({ label, value, flag, setOptions, xs, ...rest }: OptionsToggleProps) {
  const onToggle = useCallback(() => setOptions(flag, x => !x), [flag, setOptions]);
  
  return (
    <Grid xs={xs ?? 1}>
      <FormControlLabel label={label}
                        control={<Checkbox checked={value}
                                           onChange={onToggle}
                                           {...rest} />} />
    </Grid>
  );
}

interface OptionsSliderProps extends SliderProps {
  flag: keyof KanaGameOptions;
  setOptions: KanaGameSetOptions;
  label: React.ReactNode;
  leftLabel?: React.ReactNode;
  rightLabel?: React.ReactNode;
  value: number;
  min: number;
  max: number;
  log?: boolean;
}

function OptionsSlider({ flag, setOptions, label, leftLabel, rightLabel, value, min, max, log, ...rest }: OptionsSliderProps) {
  const [override, setOverride] = useState<null | number>(null);
  
  const onChangeCommitted = useCallback((ev: Event | React.SyntheticEvent, value: number | number[]) => {
    if(typeof value !== "number") value = value[0];
    if(log) value = Math.exp(value);
    setOptions(flag, value);
    setOverride(null);
  }, [flag, log, setOptions]);
  
  const onChange = useCallback((ev: Event | React.SyntheticEvent, value: number | number[]) => {
    if(typeof value !== "number") value = value[0];
    setOverride(value);
  }, []);
  
  if(log) {
    min = Math.log(min);
    max = Math.log(max);
    value = Math.log(value);
  }
  
  return (
    <SliderWrap>
      {label}
      <Slider onChange={onChange}
              onChangeCommitted={onChangeCommitted}
              min={min}
              max={max}
              value={override ?? value}
              {...rest} />
      <SliderLabels>
        <Typography variant="body2">{leftLabel}</Typography>
        <Typography variant="body2">{rightLabel}</Typography>
      </SliderLabels>
    </SliderWrap>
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
`;

const PaddedDivider = styled(Divider)`
  margin: 1rem 0;
`;

const SliderWrap = styled("div")`
  margin: 1rem 0;
`;

const SliderLabels = styled("div")`
  display: flex;
  justify-content: space-between;
  margin-top: -0.5rem;
`;
