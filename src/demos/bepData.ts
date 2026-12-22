import type { Language, Pair } from '../portfolio'

type Texts = Record<Language, string>
type Writers = Record<Language, (a: string, b: string) => string>
/** A mistake an AI could make while simplifying. `warns` marks the one that is only a warning. */
export type Breaker = { label: Pair; warns?: boolean; apply: (value: string, language: Language) => string }
export type Question = { id: number; source: Texts; choices?: readonly string[]; adapt?: { a: Writers; b: Writers }; breakers: readonly Breaker[] }

const swap = (from: string, to: string) => (value: string) => value.replace(from, to)
const by = (tr: (value: string) => string, en: (value: string) => string) => (value: string, language: Language) => (language === 'tr' ? tr : en)(value)
const digits: Breaker = { label: ['Rakamları ters yaz', 'Swap the digits'], apply: value => { const all = value.match(/\d+/g) ?? []; const last = all.at(-1); if (!last) return value; const turned = [...last].reverse().join(''); const at = value.lastIndexOf(last); return value.slice(0, at) + (turned === last ? `${last}0` : turned) + value.slice(at + last.length) } }
const joined: Breaker = { label: ['Cümleleri birleştir', 'Join the sentences'], warns: true, apply: value => value.replace(/\.\n/g, ', ') }

export const questions: readonly Question[] = [
  {
    id: 1,
    source: { tr: '48 cevizi olan Ali, cevizlerinin 15’ini kardeşine verdiğine göre geriye kaç cevizi kalmıştır?', en: 'Ali, who had 48 walnuts, gave 15 of his walnuts to his brother, so how many walnuts does he have left?' },
    adapt: {
      a: { tr: (a, b) => `Ali’nin ${a} cevizi var.\nKardeşine ${b} ceviz verdi.\nGeriye kaç cevizi kaldı?`, en: (a, b) => `Ali has ${a} walnuts.\nHe gave ${b} walnuts to his brother.\nHow many walnuts are left?` },
      b: { tr: (a, b) => `Ali’nin ${a} cevizi var.\n${b} ceviz verdi.\nKaç cevizi kaldı?`, en: (a, b) => `Ali has ${a} walnuts.\nHe gave away ${b} walnuts.\nHow many are left?` },
    },
    breakers: [
      { label: ['“verdi” yerine “aldı”', '“got” instead of “gave”'], apply: by(v => v.replace('Kardeşine', 'Kardeşinden').replace('verdi', 'aldı').replace('Geriye kaç', 'Kaç').replace('kaldı', 'oldu'), v => v.replace('gave away', 'got').replace('gave', 'got').replace('to his brother', 'from his brother').replace('are left', 'does he have now')) },
      digits,
      { label: ['“en az” ekle', 'Add “at least”'], apply: by(v => v.replace('var.', 'en az var.'), v => v.replace('has', 'has at least')) },
      joined,
    ],
  },
  {
    id: 2,
    source: { tr: 'Şule’nin 24 kırmızı balonu ile İrem’in 18 mavi balonu olduğuna göre ikisinin toplam kaç balonu vardır?', en: 'If Şule has 24 red balloons and İrem has 18 blue balloons, how many balloons do the two of them have in total?' },
    adapt: {
      a: { tr: (a, b) => `Şule’nin ${a} kırmızı balonu var.\nİrem’in ${b} mavi balonu var.\nİkisinin toplam kaç balonu var?`, en: (a, b) => `Şule has ${a} red balloons.\nİrem has ${b} blue balloons.\nHow many balloons are there in total?` },
      b: { tr: (a, b) => `Şule’nin ${a} balonu var.\nİrem’in ${b} balonu var.\nToplam kaç balon var?`, en: (a, b) => `Şule has ${a} balloons.\nİrem has ${b} balloons.\nHow many are there in total?` },
    },
    breakers: [
      { label: ['Toplamı sorma, kalanı sor', 'Ask what is left, not the total'], apply: by(v => v.replace('İkisinin toplam kaç balonu var', 'Kaç balon kaldı').replace('Toplam kaç balon var', 'Kaç balon kaldı'), v => v.replace('are there in total', 'are left')) },
      digits,
      { label: ['Fazladan sayı ekle', 'Add a number'], apply: by(swap('İkisinin', '2 çocuğun'), swap('are there', 'do the 2 children have')) },
      joined,
    ],
  },
  {
    id: 3,
    source: { tr: '36 yolcusu olan bir otobüsten durakta 9 yolcu indiğine göre otobüste kaç yolcu kalmıştır?', en: 'A bus with 36 passengers stopped and 9 passengers got off, so how many passengers are left on the bus?' },
    choices: ['25', '27', '35', '45'],
    adapt: {
      a: { tr: (a, b) => `Otobüste ${a} yolcu var.\nDurakta ${b} yolcu indi.\nOtobüste kaç yolcu kaldı?`, en: (a, b) => `There are ${a} passengers on a bus.\n${b} passengers got off.\nHow many passengers are left?` },
      b: { tr: (a, b) => `Otobüste ${a} yolcu var.\n${b} yolcu indi.\nKaç yolcu kaldı?`, en: (a, b) => `A bus has ${a} passengers.\n${b} passengers got off.\nHow many are left?` },
    },
    breakers: [
      { label: ['“indi” yerine “bindi”', '“got on” instead of “got off”'], apply: by(v => v.replace('indi', 'bindi').replace('kaldı', 'oldu'), v => v.replace('got off', 'got on').replace('are left', 'are there now')) },
      digits,
      { label: ['“yalnızca” ekle', 'Add “only”'], apply: by(v => v.replace(/(\d+) yolcu indi/, 'yalnızca $1 yolcu indi'), v => v.replace(/(\d+) passengers got off/, 'Only $1 passengers got off')) },
      joined,
    ],
  },
  { id: 4, source: { tr: 'Şekilde kaç üçgen vardır?', en: 'How many triangles are there in the figure?' }, breakers: [] },
]
