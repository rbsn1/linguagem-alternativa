import { describe, expect, it } from 'vitest';
import { DEFAULT_SETTINGS, parseSettings, pictogramUrl } from '../src/settings';

describe('parseSettings', () => {
  it('sem dados ou com lixo, usa o padrão', () => {
    expect(parseSettings(null)).toEqual(DEFAULT_SETTINGS);
    expect(parseSettings('nao é json')).toEqual(DEFAULT_SETTINGS);
    expect(parseSettings('[1,2]')).toEqual(DEFAULT_SETTINGS);
  });

  it('aceita valores válidos', () => {
    const s = parseSettings(JSON.stringify({ rate: 1.2, cols: 4, skin: 'black', hair: 'darkBrown', lock: true, voiceName: 'Luciana' }));
    expect(s).toMatchObject({ rate: 1.2, cols: 4, skin: 'black', hair: 'darkBrown', lock: true, voiceName: 'Luciana' });
  });

  it('descarta valores inválidos e limita faixas', () => {
    const s = parseSettings(JSON.stringify({ rate: 9, pitch: -3, cols: 9, skin: 'azul', hair: 1, speakOnTap: 'sim' }));
    expect(s.rate).toBe(1.5);
    expect(s.pitch).toBe(0.5);
    expect(s.cols).toBe('auto');
    expect(s.skin).toBeNull();
    expect(s.hair).toBeNull();
    expect(s.speakOnTap).toBe(true);
  });

  it('botão Enviar: ligado por padrão, pode ser desligado', () => {
    expect(parseSettings(null).share).toBe(true);
    expect(parseSettings(JSON.stringify({ share: false })).share).toBe(false);
    expect(parseSettings(JSON.stringify({ share: 'não' })).share).toBe(true);
  });
});

describe('pictogramUrl', () => {
  it('usa resolução 500 e só inclui pele/cabelo quando escolhidos', () => {
    expect(pictogramUrl(2392, { skin: null, hair: null }))
      .toBe('https://api.arasaac.org/api/pictograms/2392?plural=false&color=true&resolution=500');
    expect(pictogramUrl(2392, { skin: 'black', hair: 'black' })).toContain('&skin=black&hair=black');
  });
});
