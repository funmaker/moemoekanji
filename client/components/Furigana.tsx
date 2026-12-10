import React, { useMemo } from "react";
import { css } from "@mui/styled-engine";
import { styled, Theme } from "@mui/material";
import { transientOptions } from "../helpers/utils";

export interface FuriganaProps extends Omit<RubyProps, "children"> {
  children: string;
}

export default function Furigana({ children, ...rest }: FuriganaProps) {
  const parts = useMemo(() => parseFurigana(children), [children]);
  
  return (
    <Ruby {...rest}>
      {parts.map(({ base, ruby }, id) =>
        <Ruby key={id} over={ruby}>{base}</Ruby>,
      )}
    </Ruby>
  );
}

export interface RubyProps extends React.ComponentProps<"ruby"> {
  over?: React.ReactNode;
  under?: React.ReactNode;
  serif?: boolean;
  weight?: number;
  children: React.ReactNode;
}

export function Ruby({ over, under, serif, weight, children, ...rest }: RubyProps) {
  if(over && under) {
    return (
      <StyledRuby $under $serif={serif} $weight={weight} {...rest}>
        <StyledRuby>
          {children}
          <Rp>(</Rp>
          <Rt>{over}</Rt>
          <Rp>)</Rp>
        </StyledRuby>
        <Rp>[</Rp>
        <Rt>{under}</Rt>
        <Rp>]</Rp>
      </StyledRuby>
    );
  } else if(over) {
    return (
      <StyledRuby $serif={serif} $weight={weight} {...rest}>
        {children}
        <Rp>(</Rp>
        <Rt>{over}</Rt>
        <Rp>)</Rp>
      </StyledRuby>
    );
  } else if(under) {
    return (
      <StyledRuby $under $serif={serif} $weight={weight} {...rest}>
        {children}
        <Rp>[</Rp>
        <Rt>{under}</Rt>
        <Rp>]</Rp>
      </StyledRuby>
    );
  } else if(serif !== undefined) {
    return <Span $serif={serif} $weight={weight} {...rest}>{children}</Span>;
  } else {
    return children;
  }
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

const baseStyle = (theme: Theme, serif?: boolean, weight?: number) => css`
  ${weight && css`font-weight: ${weight}`};
  ${serif === true && css`font-family: ${theme.typography.fontFamilySerif}`};
  ${serif === false && css`font-family: ${theme.typography.fontFamily}`};
`;

const StyledRuby = styled("ruby", transientOptions)<{ $under?: boolean; $serif?: boolean; $weight?: number }>(({ theme, $under, $serif, $weight }) => css`
  ruby-position: ${$under ? "under" : "over"};
  ruby-align: center;
  
  ${baseStyle(theme, $serif, $weight)}
`);

const Span = styled("span", transientOptions)<{ $serif?: boolean; $weight?: number }>(({ theme, $serif, $weight }) => baseStyle(theme, $serif, $weight));
export const Rp = styled("rp", transientOptions)<{ $serif?: boolean; $weight?: number }>(({ theme, $serif, $weight }) => baseStyle(theme, $serif, $weight));
export const Rt = styled("rt", transientOptions)<{ $serif?: boolean; $weight?: number }>(({ theme, $serif, $weight }) => baseStyle(theme, $serif, $weight));
