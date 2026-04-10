import React from 'react';
import {
  FlexWidget,
  TextWidget,
} from 'react-native-android-widget';

interface WidgetProps {
  streak: number;
  objectiveTitle: string;
  lang: 'fr' | 'en';
}

export function MisotafWidget({ streak, objectiveTitle, lang }: WidgetProps) {
  return (
    <FlexWidget
      style={{
        height: 'match_parent',
        width: 'match_parent',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#f0fafa',
        borderRadius: 16,
      }}
    >
      <TextWidget
        text="🔥 Misotaf"
        style={{
          fontSize: 18,
          fontWeight: 'bold',
          color: '#1a3535',
          marginBottom: 4,
        }}
      />
      <TextWidget
        text={`${streak} ${lang === 'fr' ? 'jours' : 'days'}`}
        style={{
          fontSize: 28,
          fontWeight: 'bold',
          color: '#4ecdc4',
          marginBottom: 8,
        }}
      />
      {objectiveTitle ? (
        <TextWidget
          text={objectiveTitle}
          style={{
            fontSize: 13,
            color: '#7a9e9e',
            textAlign: 'center',
          }}
        />
      ) : (
        <TextWidget
          text={lang === 'fr' ? 'Aucun objectif actif' : 'No active objective'}
          style={{
            fontSize: 13,
            color: '#7a9e9e',
            textAlign: 'center',
          }}
        />
      )}
    </FlexWidget>
  );
}
