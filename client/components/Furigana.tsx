import React, { useMemo } from "react";
import { css } from "@mui/styled-engine";
import { styled } from "@mui/material";
import { transientOptions } from "../helpers/utils";

interface FuriganaProps extends React.ComponentProps<"ruby"> {
  children: string;
  sub?: string;
  serif?: boolean;
  weight?: number;
}

export default function Furigana({ children, sub, serif, weight, ...rest }: FuriganaProps) {
  const parts = useMemo(() => parseFurigana(children), [children]);
  const content = parts.map(({ base, ruby }, id) => <Part key={id} base={base} ruby={ruby} />);
  
  return (
    <Ruby $under={!!sub} $serif={serif} $weight={weight} {...rest}>
      {content}
      {sub && <>
        <Rp $serif={false}>[</Rp>
        <Rt $serif={false}>{sub}</Rt>
        <Rp $serif={false}>]</Rp>
      </>}
    </Ruby>
  );
}

function Part({ base, ruby }: TextPart) {
  if(ruby) return <Ruby>{base}<Rp>(</Rp><Rt>{ruby}</Rt><Rp>)</Rp></Ruby>;
  else return base;
}

interface TextPart {
  base: string;
  ruby?: string;
}

function parseFurigana(text: string): TextPart[] {
  const chars = [...text, " "];
  const parts: TextPart[] = [];
  let current: TextPart = {
    base: "",
  };
  
  for(const char of chars) {
    if(" 　".includes(char) || "]】］".includes(char)) {
      if(current.base || current.ruby) parts.push(current);
      current = { base: "" };
    } else if("[【［".includes(char)) {
      current.ruby ||= "";
    } else if(current.ruby !== undefined) {
      current.ruby += char;
    } else {
      current.base += char;
    }
  }
  
  return parts;
}

const Ruby = styled("ruby", transientOptions)<{ $under?: boolean; $serif?: boolean; $weight?: number }>(({ theme, $under, $serif, $weight }) => css`
  ruby-position: ${$under ? "under" : "over"};
  ruby-align: center;
  ${$weight && css`font-weight: ${$weight}`};
  ${$serif === true && css`font-family: ${theme.typography.fontFamilySerif}`};
  ${$serif === false && css`font-family: ${theme.typography.fontFamily}`};
`);

const Rp = styled("rp", transientOptions)<{ $serif?: boolean }>(({ theme, $serif }) => css`
  ${$serif === true && css`font-family: ${theme.typography.fontFamilySerif}`};
  ${$serif === false && css`font-family: ${theme.typography.fontFamily}`};
`);

const Rt = styled("rt", transientOptions)<{ $serif?: boolean }>(({ theme, $serif }) => css`
  margin: -0.33em 0;
  
  ${$serif === true && css`font-family: ${theme.typography.fontFamilySerif}`};
  ${$serif === false && css`font-family: ${theme.typography.fontFamily}`};
`);
