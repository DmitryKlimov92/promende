import './App.css'
import { useState, useRef, useEffect } from 'react'

interface Option {
  label: string
  next: string
  drink?: boolean
}

interface Scene {
  text: string
  options: Option[]
}

const scenes: Record<string, Scene> = {
  start: {
    text: 'Новогодняя ночь. Гости ушли, родные легли спать. Тебе спать не хочется, а дом кажется немножко слишком больше менее подозрительно тихим. А неплохо бы размяться и пройтись? Куда пойдёшь?',
    options: [
      { label: 'На улицу', next: 'street' },
      { label: 'На кухню', next: 'kitchen' },
      { label: 'В зал', next: 'hall' },
      { label: 'В ванную', next: 'toilet' },
    ],
  },
  hub: {
    text: 'Куда пойти теперь?',
    options: [
      { label: 'На улицу', next: 'street-again' },
      { label: 'На кухню', next: 'kitchen' },
      { label: 'В зал', next: 'hall' },
      { label: 'В ванную', next: 'toilet' },
    ],
  },
  street: {
    text: 'Во дворе шумная танцующая компания. От неё отделяются двое: подозрительно смотрящий, почти пожилой коренастый мужчина, и восточного вида девушка с рыжими волосами. Девушка радостно машет, а мужчина смотрит немного мрачно, но не враждебно. Подойти?',
    options: [
      { label: 'Да', next: 'street-yes' },
      { label: 'Нет', next: 'street-no' },
    ],
  },
  'street-yes': {
    text: '«Выпьешь с нами шампанского?» - радостно спрашивает девушка.  «Только не много, опять ты спаиваешь незнакомых людей», - замечает мужчина.',
    options: [
      { label: 'Да', next: 'street-drink', drink: true },
      { label: 'Сказать, что ты на диете', next: 'street-refuse' },
    ],
  },
  'street-drink': {
    text: 'Шампанское. Немного с привкусом какой-то заморской приправы?... Ты даже немного закашливаешься и чувствуешь прилив тепла. Девушка тоже отпивает, радостно хлопает в ладоши и смеется. Даже мужчина немного улыбается: «А вы молодец, вот, держите маленький подарок» - он протягивает баночку, на ней написано: Васаби',
    options: [{ label: 'Дальше', next: 'hub' }],
  },
  'street-refuse': {
    text: '«На диете? В Новый год?» - девушка смеётся. «Хватит доставать незнакомцев», - немного улыбается мужчина. Вот, держите маленький подарок от нас. Ты смотришь на небольшой предмет в руках: это баночка с надписью Васаби. Компания прощается и уходит. Свежий воздух. Тишина...',
    options: [{ label: 'Дальше', next: 'hub' }],
  },
  'street-no': {
    text: 'Ты возвращаешься подобру-поздорову - эти мужчины со взглядом уставшего главного героя боевика... За окном весело смеются. Может, и можно было остаться пообщаться? Но дома тепло и точно безопаснее.',
    options: [{ label: 'Дальше', next: 'hub' }],
  },
  'street-again': {
    text: 'Ты уже был на улице. Компания отправилась праздновать дальше. Пока здесь только снег и фонари.',
    options: [{ label: 'Назад', next: 'hub' }],
  },
  kitchen: {
    text: 'На кухне стоит открытая бутылка мартини и записка: «Для Деда Мороза». Ты не Дед Мороз... Или он?',
    options: [
      { label: 'Выпить', next: 'kitchen-after', drink: true },
      { label: 'Понюхать и поставить', next: 'kitchen-smell' },
      { label: 'Вылить в цветок', next: 'kitchen-plant' },
    ],
  },
  'kitchen-after': {
    text: '«Да кто же Дед Мороз, если не я!» - думаешь ты. Быстрый коктейль с оливкой готов - и вот мартини уже проглочен. Кактус на подоконнике будто смотрит и смеётся.',
    options: [{ label: 'Дальше', next: 'hub' }],
  },
  'kitchen-smell': {
    text: 'Ты принюхиваешься к напитку. Запах немного медицинский, но куда более праздничный. В голову приходят разные мысли, ты задумываешься, а затем ставишь бутылку на место.',
    options: [{ label: 'Дальше', next: 'hub' }],
  },
  'kitchen-plant': {
    text: 'Кактус теперь тоже празднует! Или тебе так кажется... «Ты празднуешь, дружище Кактус?» - спрашиваешь ты. «Да-да!» - отвечает Кактус. Хм... ',
    options: [{ label: 'Дальше', next: 'hub' }],
  },
  'kitchen-empty': {
    text: 'Кухня кажется немного пустынной, есть пока не хочется. А бутылка с мартини уже не та, что была несколько минут назад. Кактус подмигивает и засыпает.',
    options: [{ label: 'Назад', next: 'hub' }],
  },
  hall: {
    text: 'В зале погашен свет - но идёт телевизор с танцевальной программой, ёлка, гирлянды, а на столе бутылка с остатками  вина. Одна гирлянда как будто мигает невпопад. Тебе кажется, или с ней что-то не так?',
    options: [
      { label: 'Выпить', next: 'hall-after', drink: true },
      { label: 'Станцевать', next: 'hall-dance' },
      { label: 'Проверить гирлянду', next: 'hall-garland' },
    ],
  },
  'hall-after': {
    text: 'Это вино, кажется, мне и дарили,  Гирлянда мигает уже впопад. Или как это назвать? Не важно, кажется, всё в порядке!',
    options: [{ label: 'Дальше', next: 'hub' }],
  },
  'hall-dance': {
    text: 'Ты танцуешь, как танцуют люди, когда никто не видит. Чуть не врезаешься в ёлку! Ты танцуешь чуть спокойнее, но быстро выдыхаешься после весёлой ночи.',
    options: [{ label: 'Дальше', next: 'hub' }],
  },
  'hall-garland': {
    text: 'Ну и что ты голову дуришь, гирлянда? Можно было бы сегодня и без проблем поработать?',
    options: [
      { label: 'Нажать на кнопку', next: 'garland-button' },
      { label: 'Потянуть за провод', next: 'garland-wire' },
    ],
  },
  'garland-button': {
    text: 'Несколько нажатий - и гирлянда замигала ровно. Ты почти герой! Жаль, что никто не видел.',
    options: [{ label: 'Дальше', next: 'hub' }],
  },
  'garland-wire': {
    text: 'Ты тянешь за провод в поиске обрыва. Гирлянда погасла совсем. Блин.',
    options: [
      { label: 'Дёрнуть ещё раз', next: 'garland-wire-again' },
      { label: 'Оставить как есть', next: 'hub' },
    ],
  },
  'garland-wire-again': {
    text: 'Ты злишься и дёргаешь провод сильнее - ноль эффекта. Вдруг воздух рядом замерцал - и появился новогодний гном. «Ну, что ты всё дёргаешь?» - выпалил он, - «Ладно, сегодня помогу, так и быть», - он щёлкает пальцами, и гирлянда замигала снова. «Всё равно тебе никто не поверит... И да, это из-за меня в квартире было подозрительно тихо ихихихиххи», - озорно произносит гном и пропадает...',
    options: [{ label: 'Дальше', next: 'hub' }],
  },
  toilet: {
    text: 'В ванной — зеркало и декоративная ёлочка на шкафчике с зубными щетками. Ты смотришь на себя. Что делаешь?',
    options: [
      { label: 'Умыться', next: 'toilet-wash' },
      { label: 'Сфоткаться', next: 'toilet-photo' },
      { label: 'Постоять, несколько минут думая о жизни', next: 'toilet-hide' },
    ],
  },
  'toilet-wash': {
    text: 'Вода приятно освежает после весёлого вечера. Легонько вздохнув, ты смотришь на чистое лицо.',
    options: [{ label: 'Дальше', next: 'hub' }],
  },
  'toilet-photo': {
    text: 'Ты корчишь рожицу и делаешь селфи в зеркале. Смотришь на фотографию и криво улыбаешься своему отражению.',
    options: [{ label: 'Дальше', next: 'hub' }],
  },
  'toilet-hide': {
    text: 'Ты стоишь и думаешь о жизни. Весёлые мысли быстро сменяются грустными, потом медитативными. Но сейчас это быстро надоедает.',
    options: [{ label: 'Дальше', next: 'hub' }],
  },
  secret: {
    text: 'Кажется, не стоило пить всё, что попадалось! Алкогольный коктейль сделал свое коварное дело: мир перед глазами поплыл, ты оседаешь на пол, все огоньки стали ярче звезд и тут же погасли. Дед Мороз подмигнул из-за угла и пожелал сладко поспать до обеда. Секретная концовка: ты стал душой компании! С Новым годом!',
    options: [{ label: 'Начать заново', next: 'start' }],
  },
  sleep: {
    text: 'Весь дом обойден, ноги чуть гудят, глаза слипаются. С приятной усталостью и чистой душой ты ложишься спать. С Новым Годом!',
    options: [{ label: 'Начать заново', next: 'start' }],
  },

}


export const App = () => {
  const [currentSceneId, setCurrentSceneId] = useState('start');
  const [drunk, setDrunk] = useState(0);
  const [visited, setVisited] = useState<string[]>([])
  const [kitchenDone, setKitchenDone] = useState(false)

  const sceneId = currentSceneId === 'kitchen' && kitchenDone ? 'kitchen-empty' : currentSceneId
  const scene = scenes[sceneId]

  const audioRef = useRef<HTMLAudioElement>(null)
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = 0.3
    }
  }, [])

  const [isMusicOn, setIsMusicOn] = useState(false)

  const toggleMusic = () => {
    const audio = audioRef.current
    if (!audio) return
    if (isMusicOn) {
      audio.pause()
      setIsMusicOn(false)
    } else {
      audio.play()
      setIsMusicOn(true)
    }
  }

  const [volume, setVolume] = useState(0.3);

  const changeVolume = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newVolume = Number(e.currentTarget.value)
    setVolume(newVolume)
    if (audioRef.current) {
      audioRef.current.volume = newVolume
    }
  }


  const handleOption = (option: Option) => {
    if (option.next === 'start') {
      setDrunk(0)
      setVisited([])
      setKitchenDone(false)   // ← сброс, когда начинаем заново
    }
    if (option.drink) {
      const newDrunk = drunk + 1
      setDrunk(newDrunk)
      if (newDrunk >= 3) {
        setCurrentSceneId('secret')
        return
      }
    }

    // Запоминаем, в какую локацию зашли
    if (['street', 'kitchen', 'hall', 'toilet'].includes(option.next)) {
      const newVisited = [...new Set([...visited, option.next])]
      setVisited(newVisited)
    }

    // Если возвращаемся в хаб и все 4 локации уже посещены — спать
    if (option.next === 'hub' && visited.length === 4) {
      setCurrentSceneId('sleep')
      return
    }

    if (option.next === 'kitchen-after' || option.next === 'kitchen-plant') {
      setKitchenDone(true)
    }

    setCurrentSceneId(option.next)
  }

  const sceneText = scene.text.replace('%DRUNK%', String(drunk))

  return (
      <div className="app">
        <div className="snow">
          {Array.from({length: 20}).map((_, i) => (
              <span key={i} className="snowflake">❄</span>
          ))}
        </div>
        <h1>Новогодний променад</h1>

        <audio ref={audioRef} src={`${import.meta.env.BASE_URL}winter.mp3`} loop/>
        <div className="music-panel">
          <button onClick={toggleMusic}>
            {isMusicOn ? '🔇 Выключить музыку' : '🎵 Включить музыку'}
          </button>
          <input
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={volume}
              onChange={changeVolume}
              aria-label="Громкость"
          />
        </div>


        <p>{sceneText}</p>
        <div>
        {scene.options.map(option => (
              <button
                  key={option.label}
                  onClick={() => handleOption(option)}
              >
                {option.label}
              </button>
          ))}
        </div>
      </div>
  )
}
