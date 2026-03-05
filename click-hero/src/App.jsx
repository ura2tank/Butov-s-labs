
import './App.css'


import React, { useState, useEffect } from 'react';

const HERO_INIT = { energy: 100, powerPerClick: 1, heroHp: 300, heroMaxHp: 300, level: 1, coins: 0 };
const MAX_ENERGY = 100;
const REST_DURATION_SEC = 3;
const REST_HEAL_PERCENT = 0.7; // 70% от макс. HP за отдых
const COINS_PER_HIT = 1;
//  список врагов
const MONSTERS = [
  { name: 'Гоблин', hp: 50, damage: 2 },
  { name: 'Орк', hp: 70, damage: 3 },
  { name: 'Скелет', hp: 40, damage: 4 },
  { name: 'Тролль', hp: 90, damage: 2 },
];

function getRandomMonster() {
  const m = MONSTERS[Math.floor(Math.random() * MONSTERS.length)];
  return { name: m.name, enemyHp: m.hp, enemyDamage: m.damage };
}
// список предметов в магазине
const SHOP_ITEMS = [
  { id: 1, name: 'Меч', cost: 10, bonusDamage: 1, bonusMaxHp: 0, icon: '⚔️' },
  { id: 2, name: 'Топор', cost: 25, bonusDamage: 3, bonusMaxHp: 0, icon: '🪓' },
  { id: 3, name: 'Артефакт', cost: 50, bonusDamage: 5, bonusMaxHp: 0, icon: '✨' },
  { id: 4, name: 'Броня', cost: 20, bonusDamage: 0, bonusMaxHp: 15, icon: '🛡️' },
  { id: 5, name: 'Щит', cost: 35, bonusDamage: 0, bonusMaxHp: 25, icon: '🛡️' },
];

// компоненты

function HeroStats({ hero }) {
  return (
    <div style={{ border: '1px solid #333', padding: 12, marginBottom: 12 }}>
      <h2>Герой</h2>
      <p>❤️ Здоровье: {hero.heroHp} / {hero.heroMaxHp}</p>
      <p>⚡ Энергия: {hero.energy} / {MAX_ENERGY}</p>
      <p>🪙 Монеты: {hero.coins}</p>
      <p>📈 Уровень: {hero.level}</p>
      <p>⚔️ Урон за удар: {hero.powerPerClick}</p>
    </div>
  );
}

function EnemyStats({ enemy }) {
  return (
    <div style={{ border: '1px solid #333', padding: 12, marginBottom: 12 }}>
      <h2>Враг</h2>
      <p>👾 Имя врага: {enemy.name}</p>
      <p>❤️ Здоровье врага: {enemy.enemyHp}</p>
      <p>⚔️ Урон врага: {enemy.enemyDamage}</p>
    </div>
  );
}

function Controls({ onAttack, onRest, energy, isGameOver, restSecondsLeft }) {
  const noEnergy = energy === 0;
  const disabled = isGameOver || noEnergy;
  const isResting = restSecondsLeft > 0;

  return (
    <div style={{ marginBottom: 12 }}>
      <button onClick={onAttack} disabled={disabled || isResting}>
        Атаковать
      </button>
      <button onClick={onRest} disabled={isGameOver || isResting}>
        {isResting ? `Отдых... ${restSecondsLeft} сек` : 'Отдохнуть'}
      </button>
      {noEnergy && !isGameOver && !isResting && (
        <p style={{ color: '#c00', marginTop: 8 }}>Нет энергии. Нужно отдохнуть</p>
      )}
    </div>
  );
}

function Shop({ items, onBuy, message }) {
  return (
    <div style={{ border: '1px solid #333', padding: 12 }}>
      <h3>Магазин улучшений</h3>
      {items.map((item) => (
        <div key={item.id} style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8, flexWrap: 'wrap' }}>
          <span>{item.icon}</span>
          <span>{item.name}</span>
          <span>Стоимость: {item.cost}</span>
          {item.bonusDamage > 0 && <span>Урон: +{item.bonusDamage}</span>}
          {item.bonusMaxHp > 0 && <span>Макс. HP: +{item.bonusMaxHp}</span>}
          <button onClick={() => onBuy(item)}>Купить</button>
        </div>
      ))}
      {message && <p style={{ marginTop: 8 }}>{message}</p>}
    </div>
  );
}

//состояние и логика

export default function App() {
  const [hero, setHero] = useState({ ...HERO_INIT });
  const [enemy, setEnemy] = useState(() => getRandomMonster());
  const [isGameOver, setIsGameOver] = useState(false);
  const [gameResult, setGameResult] = useState(null); // 'win' | 'lose'
  const [shopMessage, setShopMessage] = useState('');
  const [restSecondsLeft, setRestSecondsLeft] = useState(0);
  const [levelUpMessage, setLevelUpMessage] = useState('');

  function handleAttack() {
    if (isGameOver || hero.energy <= 0) return;
    
    const afterHeroHit = Math.max(0, enemy.enemyHp - hero.powerPerClick);
    const heroTakesDamage = afterHeroHit > 0 ? enemy.enemyDamage : 0;
    const newHeroHp = Math.max(0, hero.heroHp - heroTakesDamage);
    const enemyKilled = afterHeroHit <= 0;

    setHero((prev) => {
      const newHero = {
        ...prev,
        energy: prev.energy - 1,
        heroHp: newHeroHp,
        coins: prev.coins + COINS_PER_HIT,
      };
      
      // повышение уровня при kill
      if (enemyKilled) {
        newHero.level = prev.level + 1;
        setLevelUpMessage(`🎉 Уровень повышен! Уровень ${newHero.level}`);
        setTimeout(() => setLevelUpMessage(''), 3000);
      }
      
      // Победа при 100 уровня
      if (newHero.level >= 100) {
        setTimeout(() => {
          setIsGameOver(true);
          setGameResult('win');
        }, 0);
      }
      
      return newHero;
    });

    if (newHeroHp <= 0) {
      setIsGameOver(true);
      setGameResult('lose');
    } else if (enemyKilled) {
      //спавн врага
      setEnemy(getRandomMonster());
    } else {
      setEnemy({ ...enemy, enemyHp: afterHeroHit });
    }
  }

  function handleRest() {
    if (isGameOver || restSecondsLeft > 0) return;
    setRestSecondsLeft(REST_DURATION_SEC);
  }
//  покупка item
  function handleBuy(item) {
    if (isGameOver) return;
    setShopMessage('');
    if (hero.coins >= item.cost) {
      setHero((prev) => ({
        ...prev,
        coins: prev.coins - item.cost,
        powerPerClick: prev.powerPerClick + (item.bonusDamage ?? 0),
        heroMaxHp: prev.heroMaxHp + (item.bonusMaxHp ?? 0),
      }));
      setShopMessage('Улучшение куплено');
    } else {
      setShopMessage('Недостаточно монет');
    }
  }

  // Таймер отдыха
  useEffect(() => {
    if (restSecondsLeft <= 0) return;
    const id = setInterval(() => {
      setRestSecondsLeft((prev) => {
        if (prev <= 1) {
          setHero((h) => ({
            ...h,
            energy: MAX_ENERGY,
            heroHp: Math.min(h.heroHp + Math.floor(h.heroMaxHp * REST_HEAL_PERCENT), h.heroMaxHp),
          }));
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [restSecondsLeft]);

  // враг атакует каждые 3 секунды (во время отдыха не бьёт)
  useEffect(() => {
    if (isGameOver || gameResult || restSecondsLeft > 0) return;
    const id = setInterval(() => {
      setHero((prev) => {
        const dmg = enemy.enemyDamage;
        const newHp = Math.max(0, prev.heroHp - dmg);
        if (newHp <= 0) {
          setTimeout(() => {
            setIsGameOver(true);
            setGameResult('lose');
          }, 0);
        }
        return { ...prev, heroHp: newHp };
      });
    }, 3000);
    return () => clearInterval(id);
  }, [isGameOver, gameResult, restSecondsLeft, enemy.enemyDamage]);

  // Экран поражения
  if (gameResult === 'lose') {
    return (
      <section style={{ padding: 20 }}>
        <h1>проигрышь</h1>
        <button
          onClick={() => {
            setHero({ ...HERO_INIT });
            setEnemy(getRandomMonster());
            setIsGameOver(false);
            setGameResult(null);
            setShopMessage('');
            setRestSecondsLeft(0);
            setLevelUpMessage('');
          }}
        >
          Новая игра
        </button>
      </section>
    );
  }

  // Экран победы
  if (gameResult === 'win') {
    return (
      <section style={{ padding: 20 }}>
        <h1>Вы победили!</h1>
        <p>Достигнут 100 уровень!</p>
        <button
          onClick={() => {
            setHero({ ...HERO_INIT });
            setEnemy(getRandomMonster());
            setIsGameOver(false);
            setGameResult(null);
            setShopMessage('');
            setRestSecondsLeft(0);
            setLevelUpMessage('');
          }}
        >
          Новая игра
        </button>
      </section>
    );
  }

  return (
    <section style={{ padding: 20, maxWidth: 480 }}>
      <h1>Click Hero</h1>
      <HeroStats hero={hero} />
      <EnemyStats enemy={enemy} />
      <Controls
        onAttack={handleAttack}
        onRest={handleRest}
        energy={hero.energy}
        isGameOver={isGameOver}
        restSecondsLeft={restSecondsLeft}
      />
      {levelUpMessage && (
        <p style={{ color: '#0a0', fontSize: '18px', fontWeight: 'bold', marginTop: 8 }}>
          {levelUpMessage}
        </p>
      )}
      <Shop
        items={SHOP_ITEMS}
        onBuy={handleBuy}
        message={shopMessage}
      />
    </section>
  );
}
