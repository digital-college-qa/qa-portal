"""Original, bilingual teaching illustrations (CC0). No live shop bug is depicted.
Exception: pair 9 slides devtools-*.svg inline Chrome DevTools icons (BSD-3-Clause, scripts/devtools-icons/LICENSE).
Run from any directory: python scripts/build-lesson-illustrations.py
Pillow measures real font widths; exported images are standalone SVG, without scripts.
"""
from pathlib import Path
from html import escape
import json
import re
import xml.etree.ElementTree as ET
from PIL import ImageFont

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'img' / 'lessons'
OUT.mkdir(parents=True, exist_ok=True)
FONT = 'C:/Windows/Fonts/arial.ttf'
INK, MUTED, LINE = '#202637', '#566078', '#d9deeb'
PURPLE, GREEN, RED = '#6241a5', '#196747', '#a42f38'

class Canvas:
    def __init__(self, mobile, lang, title):
        self.mobile, self.lang = mobile, lang
        self.w = 400 if mobile else 960
        self.parts = []
        self.box(0, 0, self.w, 1000, '#f5f3fb', stroke='none', r=0)
        self.text(24, 30, self.tr('УЧЕБНЫЙ ПРИМЕР', 'ОҚУ МЫСАЛЫ'), 17, MUTED)
        self.y = self.text(24, 66, title, 30, INK, self.w-48, bold=True) + 22

    def tr(self, ru, kz):
        return kz if self.lang == 'kz' else ru

    def box(self, x, y, w, h, fill='#fff', stroke=LINE, r=16):
        self.parts.append(f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{r}" fill="{fill}" stroke="{stroke}"/>')

    def text(self, x, y, value, size=24, color=INK, width=None, bold=False):
        font = ImageFont.truetype(FONT.replace('arial.ttf','arialbd.ttf') if bold else FONT, size)
        width = width or self.w-48
        lines=[]
        for line in value.split('\n'):
            current=''
            for word in line.split():
                candidate = (current+' '+word).strip()
                if current and font.getlength(candidate) > width:
                    lines.append(current); current=word
                else: current=candidate
            lines.append(current)
        weight='700' if bold else '400'
        for i,line in enumerate(lines):
            self.parts.append(f'<text x="{x}" y="{y+i*(size+9)}" font-size="{size}" font-weight="{weight}" fill="{color}">{escape(line)}</text>')
        return y+max(0,len(lines)-1)*(size+9)

    def button(self, x, y, w, label, color=PURPLE):
        self.box(x,y,w,48,color,stroke=color,r=12)
        self.text(x+14,y+32,label,22,'#fff',w-28,bold=True)

    def field(self, x, y, w, label, value, invalid=False):
        self.text(x,y,label,20,MUTED,w)
        self.box(x,y+12,w,46,'#fff',RED if invalid else LINE,r=8)
        if value:self.text(x+12,y+43,value,23,INK,w-24)

    def note(self, text, color=PURPLE):
        self.y = self.text(24,self.y+8,text,24,color,self.w-48,bold=True)+24

    def panels(self, items, draw):
        if self.mobile:
            w=self.w-48
            for item in items:
                self.y=draw(24,self.y,w,item)+22
        else:
            w=(self.w-68)/2
            heights=[draw(24+i*(w+20),self.y,w,item) for i,item in enumerate(items)]
            self.y=max(heights)+22

    def coffee(self,x,y):
        self.box(x,y,96,80,'#e8efe9',stroke='none',r=18)
        self.parts.append(f'<path d="M{x+25} {y+29}h44v23q0 18-22 18t-22-18z M{x+69} {y+33}q25 0 14 20h-14" fill="#fff" stroke="{GREEN}" stroke-width="3"/>')
        self.parts.append(f'<path d="M{x+39} {y+20}q-8-7 0-14 M{x+55} {y+20}q-8-7 0-14" fill="none" stroke="{GREEN}" stroke-width="3"/>')

    def save(self,name):
        h=int(self.y+8)
        # Replace the generous background with the real, content-derived height.
        self.parts[0]=self.parts[0].replace('height="1000"',f'height="{h}"')
        svg=f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {self.w} {h}" role="img" font-family="Arial, sans-serif">'+''.join(self.parts)+'</svg>\n'
        file=f'{name}-{self.lang}'+('-mobile' if self.mobile else '')+'.svg'
        (OUT/file).write_text(svg,encoding='utf8')
        return 'img/lessons/'+file

def screen(c,x,y,w,title,height=292):
    c.box(x,y,w,height)
    c.box(x,y,w,44,'#eae4f6',stroke='none',r=12)
    c.text(x+16,y+29,title,21,PURPLE,w-32,bold=True)
    return y+74

def results(c):
    def draw(x,y,w,bad):
        c.box(x,y,w,230)
        c.text(x+20,y+36,c.tr('Учебное правило','Оқу ережесі'),22,PURPLE,w-40,bold=True)
        c.text(x+20,y+76,c.tr('Ссылка открывает меню','Сілтеме мәзірді ашады'),25,INK,w-40,bold=True)
        c.text(x+20,y+119,c.tr('После нажатия:','Басқаннан кейін:'),22,MUTED,w-40)
        c.text(x+20,y+160,c.tr('Открылась главная','Басты бет ашылды') if bad else c.tr('Открылось меню','Мәзір ашылды'),25,INK,w-40,bold=True)
        c.text(x+20,y+204,'Failed' if bad else 'Passed',27,RED if bad else GREEN,w-40,bold=True)
        return y+230
    c.panels([False,True],draw)
    c.note(c.tr('Статус — результат сравнения, а не впечатление.','Мәртебе — әсер емес, салыстыру нәтижесі.'))

def check_vs_case(c):
    def draw(x,y,w,case):
        c.box(x,y,w,300)
        c.text(x+20,y+38,c.tr('Тест-кейс','Тест-кейс') if case else c.tr('Чек-лист','Чек-лист'),28,PURPLE,w-40,bold=True)
        lines=c.tr(['1. Открыть латте','2. Нажать «← В меню»','Ожидали: откроется меню','Увидели: меню открылось'],['1. Латтені ашу','2. «← Мәзірге» басу','Күттік: мәзір ашылады','Көрдік: мәзір ашылды']) if case else c.tr(['Ссылка «← В меню»','открывает меню — Passed'],['«← Мәзірге» сілтемесі','мәзірді ашады — Passed'])
        yy=y+88
        for line in lines:yy=c.text(x+20,yy,line,24,INK,w-40)+42
        return y+300
    c.panels([False,True],draw)
    c.note(c.tr('Одна проверка. В кейсе — ещё и как её повторить.','Бір тексеру. Кейсте оны қайталау жолы да бар.'))

def repeatable(c):
    def draw(x,y,w,good):
        c.box(x,y,w,220)
        c.text(x+20,y+38,c.tr('Можно повторить','Қайталауға болады') if good else c.tr('Не хватает данных','Деректер жетіспейді'),26,GREEN if good else RED,w-40,bold=True)
        c.text(x+20,y+92,c.tr('Выбрать латте. Количество 2. Нажать «В корзину».','Латтені таңдау. Саны 2. «Себетке» басу.') if good else c.tr('Добавить напиток.','Сусын қосу.'),26,INK,w-40)
        return y+220
    c.panels([False,True],draw)
    c.note(c.tr('У коллеги те же данные → ту же проверку можно повторить.','Әріптесте сол деректер → сол тексеруді қайталай алады.'))

def cinema(c):
    def draw(x,y,w,bad):
        q=screen(c,x,y,w,c.tr('Учебный кинотеатр · Афиша','Оқу кинотеатры · Афиша'))
        c.field(x+18,q,w-36,c.tr('Поиск по названию','Атауы бойынша іздеу'),'Дюна' if bad else 'дюна')
        c.button(x+18,q+78,140,c.tr('Найти','Табу'))
        c.text(x+18,q+166,c.tr('Ничего не найдено','Ештеңе табылмады') if bad else c.tr('Найден фильм «Дюна»','«Дюна» фильмі табылды'),25,RED if bad else GREEN,w-36,bold=True)
        return y+292
    c.panels([True,False],draw)
    c.note(c.tr('Правило: поиск не зависит от регистра букв.','Ереже: іздеу әріп регистріне тәуелді емес.'))
    c.note(c.tr('Что: фильм не найден → где: поиск → после ввода «Дюна».','Не: фильм табылмады → қайда: іздеу → «Дюна» енгізген соң.'))

def severity(c):
    def draw(x,y,w,priority):
        c.box(x,y,w,248)
        c.text(x+20,y+38,'Priority' if priority else 'Severity',30,PURPLE,w-40,bold=True)
        yy=c.text(x+20,y+82,c.tr('Как срочно чинить?','Қаншалықты шұғыл түзету керек?') if priority else c.tr('Как сильно мешает?','Қаншалықты кедергі?'),25,INK,w-40)+38
        c.text(x+20,yy,'High' if priority else 'Minor',29,INK,w-40,bold=True)
        c.text(x+20,yy+40,c.tr('Завтра реклама: исправить сегодня.','Ертең жарнама: бүгін түзету керек.') if priority else c.tr('Опечатка в названии. Заказ работает.','Атауда әріп қатесі. Тапсырыс жұмыс істейді.'),23,MUTED,w-40)
        return y+248
    c.panels([False,True],draw)
    c.note(c.tr('Условный пример оценки команды. Minor не означает Low.','Команда бағасының шартты мысалы. Minor — міндетті түрде Low емес.'))

def context(c):
    c.note(c.tr('Одна ошибка: поиск не находит товар по названию.','Бір қате: іздеу тауарды атауы бойынша таппайды.'))
    def draw(x,y,w,large):
        c.box(x,y,w,315)
        c.text(x+20,y+36,c.tr('Большой каталог','Үлкен каталог') if large else c.tr('Маленький магазин','Шағын дүкен'),27,PURPLE,w-40,bold=True)
        yy=c.text(x+20,y+84,c.tr('10 000 товаров. Поиск — основной путь к покупке.','10 000 тауар. Іздеу — сатып алудың негізгі жолы.') if large else c.tr('6 товаров. Все видны в меню, есть обходной путь.','6 тауар. Бәрі мәзірде көрінеді, айналып өту жолы бар.'),24,INK,w-40)+50
        c.text(x+20,yy,'Severity: Major' if large else 'Severity: Minor',24,INK,w-40,bold=True)
        c.text(x+20,yy+38,'Priority: High' if large else 'Priority: Low',24,INK,w-40,bold=True)
        return y+315
    c.panels([False,True],draw)
    c.note(c.tr('Оценки условные. Сначала узнай шкалу и правила команды.','Бағалар шартты. Алдымен команда шкаласы мен ережесін біл.'))

def form(c):
    def draw(x,y,w,empty):
        q=screen(c,x,y,w,c.tr('Негативная проверка','Негативтік тексеру') if empty else c.tr('Позитивная проверка','Позитивтік тексеру'),height=390)
        c.field(x+18,q,w-36,c.tr('Имя *','Аты *'),'' if empty else c.tr('Ая','Ая'),empty)
        c.field(x+18,q+91,w-36,c.tr('Телефон *','Телефон *'),'+7 700 000 00 01')
        c.field(x+18,q+182,w-36,c.tr('Адрес *','Мекенжай *'),c.tr('Учебная улица, 1','Оқу көшесі, 1'))
        c.text(x+18,q+280,c.tr('Имя обязательно','Аты міндетті') if empty else c.tr('Все поля заполнены','Барлық өріс толтырылған'),23,RED if empty else GREEN,w-36,bold=True)
        return y+390
    c.panels([False,True],draw)
    c.note(c.tr('В негативной проверке неверно только одно поле.','Негативтік тексеруде тек бір өріс қате.'))

def negative(c):
    def draw(x,y,w,actual):
        c.box(x,y,w,230)
        c.text(x+20,y+40,c.tr('Фактический результат','Нақты нәтиже') if actual else c.tr('Ожидаемый результат','Күтілетін нәтиже'),25,PURPLE,w-40,bold=True)
        c.text(x+20,y+108,c.tr('Заказ не создан. Рядом с именем — ошибка.','Тапсырыс жасалмады. Аттың жанында қате бар.') if actual else c.tr('Без имени заказ не создаётся. Форма объясняет почему.','Аты жоқ тапсырыс жасалмайды. Форма себебін түсіндіреді.'),25,INK,w-40)
        return y+230
    c.panels([False,True],draw)
    c.note(c.tr('Совпало → Passed. Отказ был ожидаемым.','Сәйкес келді → Passed. Бас тарту күтілді.'),GREEN)

def ambiguous(c):
    def draw(x,y,w,question):
        c.box(x,y,w,210)
        c.text(x+20,y+38,c.tr('Вопрос автору','Авторға сұрақ') if question else c.tr('Учебное требование','Оқу талабы'),25,PURPLE,w-40,bold=True)
        c.text(x+20,y+104,c.tr('За сколько секунд должны появиться результаты?','Нәтижелер неше секундта шығуы керек?') if question else c.tr('«Результаты показываются быстро».','«Нәтижелер жылдам көрсетіледі».'),27,INK,w-40)
        return y+210
    c.panels([False,True],draw)
    c.note(c.tr('Число уточняем у автора. Не придумываем сами.','Санды автордан нақтылаймыз. Өзіміз ойлап таппаймыз.'))

def uiux(c):
    def draw(x,y,w,ux):
        q=screen(c,x,y,w,'UX' if ux else 'UI')
        c.text(x+20,q,c.tr('Корзина: 2 латте','Себет: 2 латте'),26,INK,w-40,bold=True)
        c.text(x+20,q+44,c.tr('Итого: 2 600 ₸','Барлығы: 2 600 ₸'),25,INK,w-40)
        c.button(x+20,q+75,w-40,c.tr('Оформить заказ →','Тапсырыс беру →'))
        if ux:
            # Follow the next action instead of merely showing a second copy of UI.
            xx=x+w-28
            c.parts.append(f'<path d="M{xx} {q-15}v72m-8-8 8 8 8-8" fill="none" stroke="{PURPLE}" stroke-width="4"/>')
        else:
            c.parts.append(f'<rect x="{x+12}" y="{q+20}" width="{w-24}" height="36" rx="6" fill="none" stroke="{PURPLE}" stroke-width="2" stroke-dasharray="5 4"/>')
        c.text(x+20,q+160,c.tr('Понятно, куда нажать дальше?','Әрі қарай қайда басу түсінікті ме?') if ux else c.tr('Текст, цена, цвет и кнопка.','Мәтін, баға, түс және батырма.'),23,PURPLE,w-40)
        return y+292
    c.panels([False,True],draw)
    c.note(c.tr('Один экран: что видно (UI) и удобно ли действовать (UX).','Бір экран: не көрінеді (UI), әрекет ету ыңғайлы ма (UX).'))

def api_panel(c,x,y,w,title,lines):
    """A response card whose height follows its content in both languages."""
    slot=len(c.parts);c.box(x,y,w,1)
    yy=c.text(x+18,y+36,title,25,PURPLE,w-36,bold=True)+38
    for value,color,bold in lines:
        yy=c.text(x+18,yy,value,24,color,w-36,bold=bold)+38
    h=yy-y-8
    c.parts[slot]=re.sub(r'height="[^"]+"',f'height="{h}"',c.parts[slot],count=1)
    return y+h


def api_flow(c):
    names=c.tr(['Браузер','API','Сервер'],['Браузер','API','Сервер'])
    messages=c.tr(['Хочу увидеть меню','GET /products','Готовлю каталог'],['Мәзірді көргім келеді','GET /products','Каталогты дайындаймын'])
    base=c.y
    for i in range(3):
        w=c.w-48 if c.mobile else (c.w-88)/3
        x=24 if c.mobile else 24+i*(w+20)
        y=base+i*176 if c.mobile else base
        h=156 if c.mobile else 246
        c.box(x,y,w,h)
        c.text(x+18,y+34,names[i],27,PURPLE,w-36,bold=True)
        ix,iy=x+20,y+65
        if i==0:
            c.box(ix,iy,94,62,'#f1edf9',PURPLE,r=8)
            c.parts.append(f'<path d="M{ix} {iy+15}h94 M{ix+26} {iy+72}h42 M{ix+47} {iy+62}v10" stroke="{PURPLE}" stroke-width="3" fill="none"/>')
        elif i==1:
            c.box(ix+14,iy-5,64,76,'#f1edf9',PURPLE,r=8)
            c.text(ix+24,iy+32,'{ }',28,PURPLE,54,bold=True)
            c.parts.append(f'<path d="M{ix+26} {iy+48}h38 M{ix+26} {iy+58}h28" stroke="{PURPLE}" stroke-width="3"/>')
        else:
            for row in range(3):
                c.box(ix,iy+row*23,94,18,'#e5f1e9',GREEN,r=5)
                c.parts.append(f'<circle cx="{ix+80}" cy="{iy+row*23+9}" r="3" fill="{GREEN}"/>')
        if c.mobile:
            c.text(x+134,y+90,messages[i],24,INK,w-152,bold=True)
            if i<2:c.parts.append(f'<path d="M{c.w/2} {y+h+2}v14m-5-5 5 5 5-5" stroke="{PURPLE}" stroke-width="3" fill="none"/>')
        else:
            c.text(x+18,y+180,messages[i],25,INK,w-36,bold=True)
            if i<2:c.parts.append(f'<path d="M{x+w+2} {y+118}h14m-5-5 5 5-5 5" stroke="{PURPLE}" stroke-width="3" fill="none"/>')
    c.y=base+(3*176 if c.mobile else 270)
    c.note(c.tr('Ответ обратно в браузер: 200 + данные каталога.','Браузерге қайтатын жауап: 200 + каталог деректері.'),GREEN)
    c.note(c.tr('API задаёт правила общения: что можно запросить и какой ответ ждать.','API байланыс ережесін береді: нені сұрауға болады және қандай жауап күтеміз.'))


def api_tester(c):
    def draw(x,y,w,site):
        q=screen(c,x,y,w,c.tr('Меню на сайте','Сайт мәзірі') if site else 'GET /products/4',height=300)
        if site:
            c.coffee(x+20,q-8)
            c.text(x+134,q+22,c.tr('Латте','Латте'),27,INK,w-154,bold=True)
            c.text(x+20,q+112,'1 300 ₸',30,INK,w-40,bold=True)
            c.text(x+20,q+162,c.tr('Цена совпала','Баға сәйкес келді'),25,GREEN,w-40,bold=True)
        else:
            c.text(x+20,q,'HTTP 200',28,GREEN,w-40,bold=True)
            c.text(x+20,q+47,'id: 4',24,INK,w-40)
            c.text(x+20,q+91,'name: '+c.tr('Латте','Латте'),24,INK,w-40)
            c.text(x+20,q+135,'price: 1300',24,INK,w-40)
            c.text(x+20,q+185,'Network: products/4 → 200',21,PURPLE,w-40)
        return y+300
    c.panels([False,True],draw)
    c.note(c.tr('Тестировщик сверяет ответ с документацией и сайтом.','Тестілеуші жауапты құжаттамамен және сайтпен салыстырады.'))
    c.note(c.tr('В Network этот запрос можно найти фильтром products.','Network ішінде осы сұрауды products сүзгісімен табуға болады.'))


# ---- Pair 9: DevTools panels drawn as they look in Chrome (light theme).
# The icons are the real Chrome DevTools icons, BSD-3-Clause, see scripts/devtools-icons/LICENSE.
DT_ICONS = ROOT / 'scripts' / 'devtools-icons'
MONO = 'C:/Windows/Fonts/consola.ttf'
DT_BLUE, DT_INK, DT_GREY, DT_LINE, DT_BAR = '#0b57d0', '#1f1f1f', '#5f6368', '#c4c7c5', '#f3f6fc'
DT_TAG, DT_ATTR, DT_VAL, DT_STR, DT_NUM = '#881280', '#994500', '#1a1aa6', '#c41a16', '#1a1aa6'
DT_ERR, DT_ERR_BG, DT_SEL, DT_OK = '#b3261e', '#fcebeb', '#d3e3fd', '#1e8e3e'
_icons = {}

def icon(c, name, x, y, size=24, color=DT_GREY):
    if name not in _icons:
        svg = (DT_ICONS/f'{name}.svg').read_text(encoding='utf8')
        base = float(re.search(r'width="(\d+)"', svg).group(1))
        _icons[name] = (base, ''.join(re.findall(r'<(?:path|circle)\b[^>]*/>', svg)))
    base, shapes = _icons[name]
    dt_note(c)
    shapes = re.sub(r'fill="(?:black|#000)"', f'fill="{color}"', shapes)
    c.parts.append(f'<g transform="translate({x:.1f} {y:.1f}) scale({size/base:.3f})">{shapes}</g>')

def mono(c, x, y, spans, size=19):
    """One line of code in several colours. Returns the x where every span starts and the end x."""
    font = ImageFont.truetype(MONO, size); xs = []
    for value, color in spans:
        xs.append(x)
        c.parts.append(f'<text x="{x:.1f}" y="{y}" font-size="{size}" font-family="Consolas, Menlo, monospace" fill="{color}">{escape(value)}</text>')
        x += font.getlength(value)
    return xs, x

def mono_lines(value, width, size):
    font = ImageFont.truetype(MONO, size); lines = ['']
    for word in value.split(' '):
        candidate = (lines[-1]+' '+word).strip()
        if lines[-1] and font.getlength(candidate) > width: lines.append(word)
        else: lines[-1] = candidate
    return lines

def small(c, x, y, value, color=DT_GREY, size=18, bold=False):
    weight = '700' if bold else '400'
    c.parts.append(f'<text x="{x:.1f}" y="{y}" font-size="{size}" font-weight="{weight}" fill="{color}">{escape(value)}</text>')
    return x + ImageFont.truetype(FONT.replace('arial.ttf','arialbd.ttf') if bold else FONT, size).getlength(value)

def dt_frame(c):
    slot = len(c.parts); c.parts.append(''); return slot

def dt_close(c, slot, x, y, w, bottom):
    c.parts[slot] = f'<rect x="{x}" y="{y}" width="{w}" height="{bottom-y:.0f}" rx="8" fill="#fff" stroke="{DT_LINE}"/>'
    c.y = bottom + 22

def dt_note(c):
    if not any('Chromium' in part for part in c.parts): c.parts.append('<!-- Icons: Chrome DevTools, Copyright The Chromium Authors, BSD-3-Clause, see scripts/devtools-icons/LICENSE -->')

def dt_bar(c, x, y, w, active, errors=0):
    """Main DevTools toolbar: element picker, device mode, panel tabs, error counter, settings.
    On the phone-width image the tabs move to a second row."""
    two = c.mobile; h = 92 if two else 48
    c.parts.append(f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="8" fill="{DT_BAR}" stroke="{DT_LINE}"/>')
    icon(c, 'select-element', x+10, y+12, 24, DT_BLUE if active == 'pick' else DT_GREY)
    icon(c, 'devices', x+44, y+12, 24)
    c.parts.append(f'<path d="M{x+80} {y+12}v24" stroke="{DT_LINE}" stroke-width="2"/>')
    rx = x + w - 6
    for name in ['cross', 'dots-vertical', 'gear']:
        rx -= 32; icon(c, name, rx, y+12, 24)
    if errors:
        rx -= 46; icon(c, 'cross-circle-filled', rx, y+13, 22, '#dc362e'); small(c, rx+26, y+31, str(errors), DT_ERR, 18, True)
    if two: c.parts.append(f'<path d="M{x} {y+48}h{w}" stroke="{DT_LINE}"/>')
    tabs = ['Elements', 'Console', 'Network'] if two else ['Elements', 'Console', 'Sources', 'Network', 'Application', 'Security']
    tx, ty = (x+14, y+77) if two else (x+96, y+31)
    font = ImageFont.truetype(FONT, 19)
    for tab in tabs:
        tw = font.getlength(tab)
        small(c, tx, ty, tab, DT_INK if tab == active else DT_GREY, 19, tab == active)
        if tab == active: c.parts.append(f'<rect x="{tx-6:.1f}" y="{ty+11}" width="{tw+14:.1f}" height="3" fill="{DT_BLUE}"/>')
        tx += tw + 26
    small(c, tx, ty, '»', DT_GREY, 21, True)
    return y + h

def legend(c, rows):
    """Explanations under a panel. A key is ('icon', name[, colour]) or ('key', label)."""
    bold = ImageFont.truetype(FONT.replace('arial.ttf','arialbd.ttf'), 19)
    for key, value in rows:
        x, y = 24, c.y
        if key[0] == 'icon':
            kw = 48; c.box(x, y, kw, 44, '#fff', LINE, r=10); icon(c, key[1], x+10, y+8, 28, key[2] if len(key) > 2 else DT_INK)
        else:
            kw = bold.getlength(key[1]) + 26; c.box(x, y, kw, 44, '#fff', LINE, r=10); small(c, x+13, y+29, key[1], DT_INK, 19, True)
        bottom = c.text(x+kw+14, y+29, value, 22, INK, c.w-24-(x+kw+14))
        c.y = max(y+44, bottom+10) + 14

def devtools_open(c):
    x, w = 24, c.w-48
    c.y = c.text(24, c.y+6, c.tr('Открыть: F12 · Ctrl+Shift+I · или правый клик по странице → «Просмотреть код»', 'Ашу: F12 · Ctrl+Shift+I · не беттегі оң жақ батырма → «Просмотреть код»'), 22, INK, w, bold=True) + 30
    c.y = dt_bar(c, x, c.y, w, 'Elements', errors=1) + 24
    legend(c, [
        (('icon', 'select-element', DT_BLUE), c.tr('Выбрать элемент: нажми и кликни по месту на странице — откроется его код. Ctrl+Shift+C', 'Элементті таңдау: бас та, беттегі орынды шерт — оның коды ашылады. Ctrl+Shift+C')),
        (('icon', 'devices'), c.tr('Режим телефона: страница в ширину экрана телефона. Ctrl+Shift+M', 'Телефон режимі: бет телефон экранының еніндей болады. Ctrl+Shift+M')),
        (('key', 'Elements'), c.tr('Вкладки-разделы. В русском Chrome: Элементы, Консоль, Источники, Сеть, Приложение, Безопасность. » — остальные вкладки.', 'Қойынды-бөлімдер. Орыс тіліндегі Chrome-да: Элементы, Консоль, Источники, Сеть, Приложение, Безопасность. » — қалған қойындылар.')),
        (('icon', 'cross-circle-filled', '#dc362e'), c.tr('Красный значок с числом — на странице есть ошибки. Их список — в Console.', 'Саны бар қызыл белгі — бетте қателер бар. Олардың тізімі — Console-да.')),
        (('icon', 'gear'), c.tr('Настройки DevTools: тема и язык панелей.', 'DevTools баптаулары: тақырып және панель тілі.')),
        (('icon', 'dots-vertical'), c.tr('Меню: где держать панель — справа, снизу или отдельным окном.', 'Мәзір: панельді қайда ұстау — оң жақта, төменде не бөлек терезеде.')),
        (('icon', 'cross'), c.tr('Закрыть DevTools. Снова открыть — F12.', 'DevTools-ты жабу. Қайта ашу — F12.')),
    ])

def devtools_elements(c):
    x, w = 24, c.w-48; slot = dt_frame(c); top = c.y
    y = dt_bar(c, x, top, w, 'Elements') + 10
    size, lh = (17, 34) if c.mobile else (20, 38)
    rows = [
        (0, [('<div ', DT_TAG), ('class', DT_ATTR), ('="film"', DT_VAL), ('>', DT_TAG)], ''),
        (1, [('<h1>', DT_TAG), ('Дюна', DT_INK), ('</h1>', DT_TAG)], 'edit'),
        (1, [('<p>', DT_TAG), ('166 минут', DT_INK), ('</p>', DT_TAG)], ''),
        (1, [('<button ', DT_TAG), ('disabled', DT_ATTR), ('>−</button>', DT_TAG)], 'attr'),
        (0, [('</div>', DT_TAG)], ''),
    ]
    for depth, spans, mark in rows:
        y += lh
        if mark == 'edit': c.parts.append(f'<rect x="{x+1}" y="{y-lh+9}" width="{w-2}" height="{lh}" fill="{DT_SEL}"/>')
        xs, end = mono(c, x+16+depth*26, y, spans, size)
        if mark == 'edit':
            right = xs[2]
            c.parts.insert(-len(spans), f'<rect x="{xs[1]-1:.1f}" y="{y-size-2}" width="{right-xs[1]+2:.1f}" height="{size+10}" rx="3" fill="#fff" stroke="{DT_BLUE}" stroke-width="2"/>')
            if not c.mobile: small(c, end+14, y, '== $0', DT_GREY, 17)
        if mark == 'attr':
            c.parts.append(f'<rect x="{xs[1]-1:.1f}" y="{y-size-2}" width="{xs[2]-xs[1]+1:.1f}" height="{size+10}" rx="3" fill="none" stroke="#e37400" stroke-width="2"/>')
    dt_close(c, slot, x, top, w, y+22)
    legend(c, [
        (('icon', 'select-element', DT_BLUE), c.tr('Нажми стрелку и кликни по названию фильма на странице — в коде подсветится его строка <h1>.', 'Көрсеткіні басып, беттегі фильм атауын шерт — кодта оның <h1> жолы белгіленеді.')),
        (('key', '2×'), c.tr('Двойной клик по тексту между тегами — впиши свой и нажми Enter. Так проверяют длинные тексты.', 'Тегтер арасындағы мәтінді екі рет бас — өзіңдікін жазып, Enter бас. Ұзын мәтінді осылай тексереді.')),
        (('key', 'disabled'), c.tr('Атрибут disabled делает кнопку серой. Двойной клик по нему → сотри → Enter: кнопка оживёт. Сайт всё равно не должен дать сделать лишнее.', 'disabled атрибуты батырманы сұр етеді. Оны екі рет бас → өшір → Enter: батырма белсенді болады. Сайт бәрібір артық әрекетке жол бермеуі керек.')),
        (('key', 'F5'), c.tr('Все правки только в твоём браузере: после F5 страница снова такая, как прислал сервер.', 'Барлық түзету тек сенің браузеріңде: F5-тен кейін бет сервер жібергендей қайта шығады.')),
    ])

def devtools_console(c):
    x, w = 24, c.w-48; slot = dt_frame(c); top = c.y
    y = dt_bar(c, x, top, w, 'Console', errors=1)
    icon(c, 'left-panel-open', x+10, y+10, 24); icon(c, 'clear', x+44, y+10, 24)
    tx = small(c, x+84, y+29, 'top', DT_INK, 18); icon(c, 'triangle-down', tx+4, y+15, 16)
    icon(c, 'eye', tx+30, y+10, 24)
    fx = tx+66; fw = (x+w-12-fx) if c.mobile else 300
    c.box(fx, y+8, fw, 30, '#fff', DT_LINE, r=6); small(c, fx+10, y+29, 'Filter', '#80868b', 17)
    if not c.mobile:
        lx = small(c, fx+fw+18, y+29, 'Default levels', DT_INK, 18); icon(c, 'triangle-down', lx+4, y+15, 16)
    c.parts.append(f'<path d="M{x} {y+46}h{w}" stroke="{DT_LINE}"/>')
    y += 46
    size = 16 if c.mobile else 18; lh = size+12
    msg = "Uncaught TypeError: Cannot read properties of undefined (reading 'seats')"
    lines = mono_lines(msg, w-56-(0 if c.mobile else 150), size)
    h = len(lines)*lh + (lh if c.mobile else 0) + 18
    c.parts.append(f'<rect x="{x+1}" y="{y}" width="{w-2}" height="{h}" fill="{DT_ERR_BG}"/><path d="M{x} {y}h{w}M{x} {y+h}h{w}" stroke="#f9dedc"/>')
    icon(c, 'cross-circle-filled', x+12, y+10, 22, '#dc362e')
    for i, line in enumerate(lines): mono(c, x+44, y+28+i*lh, [(line, DT_ERR)], size)
    link = 'cinema.js:214'; lw = ImageFont.truetype(FONT, 17).getlength(link)
    ly = y+28+(len(lines)*lh if c.mobile else 0); lx = x+w-14-lw
    small(c, lx, ly, link, DT_GREY, 17); c.parts.append(f'<path d="M{lx:.1f} {ly+4}h{lw:.1f}" stroke="{DT_GREY}"/>')
    y += h
    for prompt, spans in [('›', [('document.title', DT_INK)]), ('‹·', [("'Кинотеатр — Дюна'", DT_STR)]), ('›', [('|', DT_BLUE)])]:
        y += lh+6
        small(c, x+14, y, prompt, DT_BLUE if prompt == '›' else DT_GREY, 22, True)
        mono(c, x+44, y, spans, size)
        c.parts.append(f'<path d="M{x} {y+12}h{w}" stroke="#eceff1"/>')
    dt_close(c, slot, x, top, w, y+20)
    legend(c, [
        (('icon', 'clear'), c.tr('Очистить Console — Ctrl+L. Очищай перед проверкой, чтобы видеть только новые ошибки.', 'Console-ды тазалау — Ctrl+L. Тексерер алдында тазала, сонда тек жаңа қателер көрінеді.')),
        (('icon', 'cross-circle-filled', '#dc362e'), c.tr('Красная строка — ошибка. Скопируй её текст целиком и файл:строка справа — их ждёт разработчик.', 'Қызыл жол — қате. Мәтінін толық және оң жақтағы файл:жолды көшір — оларды әзірлеуші күтеді.')),
        (('key', '›'), c.tr('Строка для команд: напечатай команду и нажми Enter — ответ появится ниже.', 'Команда жолы: команданы жазып, Enter бас — жауап төменде шығады.')),
        (('key', 'Enter'), c.tr('Введи команду вручную. Запиши действие перед ошибкой и имя файла со строкой.', 'Команданы қолмен енгіз. Қатеге дейінгі әрекетті, файл атауын және жол нөмірін жаз.')),
    ])

def devtools_network(c):
    x, w = 24, c.w-48; slot = dt_frame(c); top = c.y
    y = dt_bar(c, x, top, w, 'Network')
    icon(c, 'record-start', x+10, y+10, 24, '#dc362e'); icon(c, 'clear', x+44, y+10, 24)
    c.parts.append(f'<path d="M{x+78} {y+12}v22" stroke="{DT_LINE}" stroke-width="2"/>')
    icon(c, 'filter', x+88, y+10, 24, DT_BLUE); icon(c, 'search', x+122, y+10, 24)
    if not c.mobile:
        for i, label in enumerate(['Preserve log', 'Disable cache']):
            bx = x+180+i*190; c.box(bx, y+15, 16, 16, '#fff', DT_GREY, r=3); small(c, bx+24, y+29, label, DT_INK, 18)
    c.parts.append(f'<path d="M{x} {y+46}h{w}" stroke="{DT_LINE}"/>')
    y += 46
    fw = 150 if c.mobile else 220
    c.box(x+10, y+8, fw, 30, '#fff', DT_BLUE, r=6); small(c, x+20, y+29, 'films', DT_INK, 18)
    cx = x+fw+24
    for chip in (['All', 'Fetch/XHR'] if c.mobile else ['All', 'Fetch/XHR', 'Doc', 'CSS', 'JS', 'Img']):
        cw = ImageFont.truetype(FONT, 17).getlength(chip)+18
        if chip == 'All': c.box(cx, y+10, cw, 26, '#d3e3fd', 'none', r=13)
        small(c, cx+9, y+29, chip, DT_INK, 17); cx += cw+6
    c.parts.append(f'<path d="M{x} {y+46}h{w}" stroke="{DT_LINE}"/>')
    y += 46
    cols = [(0, 'Name'), (0.52, 'Status'), (0.72, 'Type')] if c.mobile else [(0, 'Name'), (0.36, 'Status'), (0.5, 'Type'), (0.66, 'Size'), (0.84, 'Time')]
    rows = [['films.css', '200', 'stylesheet', '2.1 kB', '18 ms'], ['7?lang=ru', '200', 'fetch', '412 B', '35 ms']]
    for i, cells in enumerate([['Name', 'Status', 'Type', 'Size', 'Time']]+rows):
        if i == 2: c.parts.append(f'<rect x="{x+1}" y="{y}" width="{w-2}" height="38" fill="{DT_SEL}"/>')
        for (frac, _), value in zip(cols, cells):
            small(c, x+12+frac*(w-24), y+26, value, DT_GREY if i == 0 else DT_INK, 17, i == 0)
        c.parts.append(f'<path d="M{x} {y+38}h{w}" stroke="#eceff1"/>')
        y += 38
    def subtabs(y, active):
        icon(c, 'cross', x+10, y+8, 20)
        tx = x+42
        for tab in (['Headers', 'Preview', 'Response'] if c.mobile else ['Headers', 'Preview', 'Response', 'Timing']):
            tw = ImageFont.truetype(FONT, 18).getlength(tab)
            small(c, tx, y+25, tab, DT_INK if tab == active else DT_GREY, 18, tab == active)
            if tab == active: c.parts.append(f'<rect x="{tx-5:.1f}" y="{y+34}" width="{tw+10:.1f}" height="3" fill="{DT_BLUE}"/>')
            tx += tw+22
        c.parts.append(f'<path d="M{x} {y+37}h{w}" stroke="{DT_LINE}"/>')
        return y+37
    y = subtabs(y+10, 'Headers') + 8
    size = 16 if c.mobile else 18
    for label, value, ok in [('Request URL', 'cinema.example/api/films/7?lang=ru', False), ('Request Method', 'GET', False), ('Status Code', '200 OK', True)]:
        if c.mobile:
            y += 28; small(c, x+14, y, label, DT_GREY, 17, True); y += 26; vx = x+14
        else:
            y += 32; small(c, x+14, y, label, DT_GREY, 18, True); vx = x+200
        if ok: c.parts.append(f'<circle cx="{vx+7}" cy="{y-6}" r="7" fill="{DT_OK}"/>'); vx += 22
        mono(c, vx, y, [(value, DT_INK)], size)
    y = subtabs(y+18, 'Preview') + 4
    for depth, spans in [(0, [('▼ {name: "Дюна", minutes: 166, …}', DT_INK)]), (1, [('name', DT_TAG), (': ', DT_INK), ('"Дюна"', DT_STR)]),
                         (1, [('minutes', DT_TAG), (': ', DT_INK), ('166', DT_NUM)]), (1, [('age', DT_TAG), (': ', DT_INK), ('18', DT_NUM)]),
                         (1, [('inCinema', DT_TAG), (': ', DT_INK), ('true', DT_NUM)])]:
        y += 30; mono(c, x+14+depth*24, y, spans, size)
    dt_close(c, slot, x, top, w, y+18)
    legend(c, [
        (('icon', 'record-start', '#dc362e'), c.tr('Красная точка — Network записывает запросы. Открой вкладку до F5, иначе список пуст.', 'Қызыл нүкте — Network сұрауларды жазып жатыр. Қойындыны F5-тен бұрын аш, әйтпесе тізім бос.')),
        (('key', 'films'), c.tr('Фильтр — часть адреса запроса, например films или products. Потом F5 и клик по нужной строке.', 'Сүзгі — сұрау мекенжайының бөлігі, мысалы films не products. Содан кейін F5 және керек жолды бас.')),
        (('key', 'Headers'), c.tr('Метод (GET), адрес (Request URL) и Status Code: 200 — успех, 404 — не найдено, 500 — ошибка сервера.', 'Әдіс (GET), мекенжай (Request URL) және Status Code: 200 — сәтті, 404 — табылмады, 500 — сервер қатесі.')),
        (('key', 'Preview'), c.tr('Что прислал сервер. Ответ неверный — баг сервера; ответ верный, а экран другой — баг экрана.', 'Сервер не жіберді. Жауап қате — сервердің багы; жауап дұрыс, ал экран басқаша — экранның багы.')),
    ])

def devtools_more(c):
    cards = [
        ('Sources', 'Источники', ['file-script'], DT_GREY, c.tr('Файлы сайта: HTML, CSS, JS. Клик по cinema.js:214 в Console открывает здесь нужную строку кода.', 'Сайт файлдары: HTML, CSS, JS. Console-дағы cinema.js:214 басылса, кодтың сол жолы осында ашылады.')),
        ('Application', 'Приложение', ['database', 'cookie'], DT_GREY, c.tr('Что сайт хранит в браузере: Local storage, Cookies. Кнопка Clear site data стирает всё — можно начать с чистого листа.', 'Сайт браузерде не сақтайды: Local storage, Cookies. Clear site data батырмасы бәрін өшіреді — таза парақтан бастауға болады.')),
        ('Security', 'Безопасность', ['lock'], DT_OK, c.tr('Защищено ли соединение: HTTPS и действующий сертификат. Красное предупреждение — опасно вводить пароль и платить.', 'Байланыс қорғалған ба: HTTPS және жарамды сертификат. Қызыл ескерту — құпиясөз енгізу мен төлеу қауіпті.')),
        ('Lighthouse', 'Lighthouse', [], DT_GREY, c.tr('Отчёт о качестве страницы одной кнопкой: скорость, доступность, SEO.', 'Бір батырмамен бет сапасы туралы есеп: жылдамдық, қолжетімділік, SEO.')),
    ]
    def card(x, y, w, item):
        tab, local, icons, color, value = item
        slot = len(c.parts); c.box(x, y, w, 1)
        ix = x+18
        for name in icons: c.box(ix, y+16, 48, 44, DT_BAR, DT_LINE, r=10); icon(c, name, ix+10, y+24, 28, color); ix += 56
        tx = small(c, ix+4 if icons else x+18, y+46, tab, DT_INK, 24, True)
        tw = ImageFont.truetype(FONT.replace('arial.ttf','arialbd.ttf'), 24).getlength(tab)
        c.parts.append(f'<rect x="{tx-tw-4:.1f}" y="{y+56}" width="{tw+8:.1f}" height="3" fill="{DT_BLUE}"/>')
        if c.lang == 'kz':
            local = {'Sources':'Дереккөздер', 'Application':'Қолданба', 'Security':'Қауіпсіздік'}.get(tab,tab)
        offset = 0
        if local != tab:
            if c.mobile:
                small(c, x+18, y+90, local, DT_GREY, 20)
                offset = 28
            else:
                small(c, tx+12, y+46, '· '+local, DT_GREY, 20)
        bottom = c.text(x+18, y+100+offset, value, 22, INK, w-36)+24
        c.parts[slot] = re.sub(r'height="[^"]+"', f'height="{bottom-y}"', c.parts[slot], count=1)
        return bottom
    c.panels(cards[:2], card); c.panels(cards[2:], card)
    c.note(c.tr('Сегодня работаем в Elements, Console и Network. Остальные вкладки — чтобы знать, где что.', 'Бүгін Elements, Console және Network-те жұмыс істейміз. Қалғандары — не қайда екенін білу үшін.'))


def api_responses(c):
    def draw(x,y,w,missing):
        lines=[('HTTP 404' if missing else 'HTTP 200',RED if missing else GREEN,True)]
        lines+= [(c.tr('Такого напитка нет','Мұндай сусын жоқ'),INK,False),('error.code:',MUTED,False),('PRODUCT_NOT_FOUND',RED,True)] if missing else [('id: 4',INK,False),('name: '+c.tr('Латте','Латте'),INK,False),('price: 1300',INK,True)]
        return api_panel(c,x,y,w,'GET /products/50' if missing else 'GET /products/4',lines)
    c.panels([False,True],draw)
    c.note(c.tr('Читаем и код, и данные. Для отсутствующего товара 404 ожидаем.','Кодты да, деректерді де оқимыз. Жоқ тауар үшін 404 күтеміз.'))


def code_panel(c, x, y, w, title, rows):
    """rows: (kind, text, color, bold) — kind 'code' (monospace) or 'text' (Arial, wraps)."""
    slot = len(c.parts); c.box(x, y, w, 1)
    c.box(x, y, w, 44, '#eae4f6', stroke='none', r=12)
    c.text(x+16, y+29, title, 21, PURPLE, w-32, bold=True)
    yy = y + 78
    size = 16 if c.mobile else 18
    for kind, value, color, bold in rows:
        if kind == 'gap':
            yy += 10; continue
        if kind == 'code':
            c.parts.append(f'<text x="{x+18}" y="{yy}" font-size="{size}" font-family="Consolas, Menlo, monospace" xml:space="preserve"'
                           f'{" font-weight=\"700\"" if bold else ""} fill="{color}">{escape(value)}</text>')
            yy += size + 12
        else:
            yy = c.text(x+18, yy, value, 21, color, w-36, bold=bold) + 34
    h = yy - y - 8
    c.parts[slot] = re.sub(r'height="[^"]+"', f'height="{h}"', c.parts[slot], count=1)
    return y + h

def run_passed(c):
    def draw(x, y, w, terminal):
        if terminal:
            return code_panel(c, x, y, w, c.tr('Терминал VS Code', 'VS Code терминалы'), [
                ('code', '> npx playwright test 00', INK, True),
                ('code', 'Running 1 test using 1 worker', MUTED, False),
                ('code', '✓ 00-proverka.spec.js', GREEN, False),
                ('gap', '', '', False),
                ('code', '1 passed (3.1s)', GREEN, True)])
        return code_panel(c, x, y, w, 'tests/00-proverka.spec.js', [
            ('code', 'await page.goto(', INK, False),
            ('code', "  'menu.html?version=2.0');", INK, False),
            ('text', c.tr('↑ действие: открыть меню', '↑ әрекет: мәзірді ашу'), PURPLE, True),
            ('code', 'await expect(page.getByRole(', INK, False),
            ('code', "  'heading', { name: 'Меню' }))", INK, False),
            ('code', '  .toBeVisible();', INK, False),
            ('text', c.tr('↑ проверка: заголовок «Меню» виден', '↑ тексеру: «Меню» тақырыбы көрінеді'), GREEN, True)])
    c.panels([False, True], draw)
    c.note(c.tr('Действие делает шаг, expect сверяет страницу с ожиданием. Совпало — passed, нет — failed.',
                'Әрекет қадам жасайды, expect бетті күтілгенмен салыстырады. Сәйкес — passed, жоқ — failed.'))

def run_failed(c):
    def draw(x, y, w, terminal):
        if terminal:
            return code_panel(c, x, y, w, c.tr('Терминал VS Code', 'VS Code терминалы'), [
                ('code', '✘ 1 failed', RED, True),
                ('code', 'expect(seats).toHaveCount(2)', INK, False),
                ('gap', '', '', False),
                ('code', 'Expected: 2', GREEN, True),
                ('code', 'Received: 1', RED, True)])
        return code_panel(c, x, y, w, c.tr('Кинотеатр · правило CIN-04', 'Кинотеатр · CIN-04 ережесі'), [
            ('text', c.tr('Можно выбрать от 1 до 6 мест. Выбранные места подсвечены.',
                          '1-ден 6-ға дейін орын таңдауға болады. Таңдалған орындар белгіленеді.'), INK, False),
            ('text', c.tr('Тест: нажал 2 места → ждёт 2 подсвеченных.',
                          'Тест: 2 орынды басты → 2 белгіленген орын күтеді.'), PURPLE, True)])
    c.panels([False, True], draw)
    c.note(c.tr('Expected — что ждал тест. Received — что получил на самом деле.',
                'Expected — тест не күтті. Received — шын мәнінде не алды.'))
    c.note(c.tr('CIN-04 разрешает 2 места → ошибся сайт, а не тест.',
                'CIN-04 2 орынға рұқсат береді → тест емес, сайт қателесті.'), GREEN)


# Paired examples use the same data as the written exercises.
def compare(c, items):
    def draw(x, y, w, item):
        label, main, body, color = item
        slot = len(c.parts)
        q = c.text(x+18, y+34, label, 20, color, w-36, True)
        q = c.text(x+18, q+47, main, 27, INK, w-36, True)
        q = c.text(x+18, q+40, body, 22, MUTED, w-36)
        c.box(x,y,w,q+22-y)
        c.parts.insert(slot,c.parts.pop())
        c.box(x,y+16,6,q-y-7,color,'none',3)
        return q+22
    c.panels(items,draw)

def sequence(c, rows):
    # A vertical line joins the numbered events. Values align in the final column.
    for i,(name,value,color) in enumerate(rows):
        x,y,w=24,c.y,c.w-48
        slot=len(c.parts)
        c.box(x+12,y+12,36,36,color,'none',18)
        c.text(x+24,y+38,str(i+1),21,'#fff',bold=True)
        a=c.text(x+62,y+38,name,21 if c.mobile else 22,INK,w-78 if c.mobile else 400,True)
        b=c.text(x+62 if c.mobile else 500,a+32 if c.mobile else y+38,value,21 if c.mobile else 22,color,w-78 if c.mobile else 414,True)
        c.y=max(a,b)+22
        c.box(x,y,w,c.y-y)
        c.parts.insert(slot,c.parts.pop())
        if i+1<len(rows):
            c.box(x+28,c.y,4,10,LINE,'none',0)
        c.y+=10
    c.y+=10

def first_check(c):
    t=c.tr
    compare(c,[(t('До клика · CRT-05','Басқанға дейін · CRT-05'),t('Ожидаю меню','Мәзірді күтемін'),t('Корзина пуста. Есть ссылка «В меню».','Себет бос. «Мәзірге» сілтемесі бар.'),PURPLE),
               (t('После клика','Басқаннан кейін'),t('Открылось меню','Мәзір ашылды'),t('На экране список напитков. Проверка ссылки прошла.','Экранда сусындар тізімі бар. Сілтеме тексеруден өтті.'),GREEN)])
    c.note(t('Ссылка работает → Passed. Запрет оформления проверяем отдельно.','Сілтеме жұмыс істейді → Passed. Тапсырысқа тыйымды бөлек тексереміз.'),GREEN)

def six_checks(c):
    t=c.tr
    sequence(c,[(t('Название','Атауы'),'Латте   ·   Passed',GREEN),
                (t('Цена','Баға'),'1 300 ₸   ·   Passed',GREEN),
                (t('Количество в начале','Бастапқы саны'),'1   ·   Passed',GREEN),
                (t('Кнопка есть','Түйме бар'),t('«В корзину»   ·   Passed','«Себетке»   ·   Passed'),GREEN),
                (t('Количество после «+»','«+» басқандағы саны'),'2   ·   Passed',GREEN),
                (t('Сумма после «+»','«+» басқандағы сома'),'1 300 ₸   ·   Failed',RED)])
    c.note(t('Ожидали 2 × 1 300 = 2 600 ₸. На экране осталось 1 300 ₸.','2 × 1 300 = 2 600 ₸ күттік. Экранда 1 300 ₸ қалды.'),RED)

def two_cases(c):
    t=c.tr
    c.note(t('B-01 · Булочка с корицей стоит 500 ₸. Начни с пустой корзины.','B-01 · Даршын қосылған тоқаш 500 ₸ тұрады. Бос себеттен баста.'))
    def draw(x,y,w,q):
        c.box(x,y,w,204)
        c.text(x+20,y+34,'TC-CRT-00'+str(q),22,PURPLE,bold=True)
        for i in range(q):
            cx=x+54+80*i
            c.parts.append(f'<g transform="translate({cx} {y+97})"><circle r="34" fill="#ffce88" stroke="#a85a2c" stroke-width="3"/><path d="M0 0c-8 -12 -18 5 -5 10c19 7 27 -24 3 -29c-32 -6 -37 41 -2 45c18 2 30 -12 30 -27" stroke="#984521" fill="none" stroke-width="5" stroke-linecap="round"/></g>')
        c.text(x+20,y+178,'500 × '+str(q)+' = '+('500' if q==1 else '1 000')+' ₸',27,GREEN,w-36,True)
        return y+204
    c.panels([1,2],draw)
    c.note(t('Уточни, есть ли скидка за две штуки. В этом примере скидки нет.','Екі данаға жеңілдік бар ма? Нақтылап ал. Бұл мысалда жеңілдік жоқ.'))

def bakery_count(c):
    t=c.tr
    c.note(t('В корзине одна булочка. Нажми «+» один раз.','Себетте бір тоқаш бар. «+» түймесін бір рет бас.'))
    def draw(x,y,w,item):
        label,count,color=item
        c.box(x,y,w,144)
        c.text(x+20,y+34,label,22,color,w-40,True)
        left=x+(w-250)/2
        c.button(left,y+61,54,'−')
        c.box(left+66,y+61,118,48,'#f5f3fb',color,10)
        c.text(left+116,y+95,count,30,color,bold=True)
        c.button(left+196,y+61,54,'+')
        return y+144
    c.panels([(t('Ожидали','Күтілетін сан'),'2',GREEN),(t('Получили','Нақты сан'),'3',RED)],draw)
    c.note(t('Заголовок отчёта · В корзине одно нажатие «+» меняет количество с 1 на 3.','Есеп тақырыбы · Себетте «+» түймесін бір рет басқанда саны 1-ден 3-ке өзгереді.'))

def search_pair(c):
    t=c.tr
    c.note(t('AF-2 · Поиск не зависит от регистра букв.','AF-2 · Іздеу әріп регистріне тәуелді емес.'))
    def draw(x,y,w,item):
        label,button,result,color=item
        c.box(x,y,w,183)
        c.text(x+18,y+34,label,21,MUTED,w-36,True)
        c.box(x+18,y+54,w-168,48,'#f5f3fb',LINE,10)
        c.text(x+31,y+86,'дюна',22,INK)
        c.button(x+w-136,y+54,118,button)
        c.text(x+18,y+149,result,23,color,w-36,True)
        return y+183
    c.panels([(t('Макет','Макет'),t('Искать','Іздеу'),'Дюна',GREEN),
              (t('Экран','Экран'),t('Найти','Табу'),t('Ничего не найдено','Ештеңе табылмады'),RED)],draw)
    c.note(t('Фильм должен быть в выдаче. А текст кнопки в AF-2 не указан. Уточни его у менеджера.','Фильм нәтижеде болуы керек. AF-2 ережесінде түйме мәтіні көрсетілмеген. Оны менеджерден сұра.'))

def input_types(c):
    t=c.tr
    sequence(c,[(t('«Ая» · 2 буквы','«Ая» · 2 әріп'),t('Принято → Passed','Қабылданды → Passed'),GREEN),
                (t('«  Ая  » · пробелы по краям','«  Ая  » · шеткі бос орындар'),t('Принято → Passed','Қабылданды → Passed'),GREEN),
                (t('Имя отсутствует','Есім жоқ'),t('Отказ по правилу → Passed','Ереже бойынша бас тарту → Passed'),GREEN)])
    c.note(t('В примере пробелы по краям не считаются. Только третий ввод запрещён.','Мысалда шеткі бос орындар саналмайды. Тек үшінші мәнге тыйым бар.'))

def edges(c):
    t=c.tr
    def draw(x,y,w,high):
        c.box(x,y,w,198)
        c.text(x+16,y+36,t('Верхняя граница','Жоғарғы шек') if high else t('Нижняя граница','Төменгі шек'),23,PURPLE,w-32,True)
        d=(w-28)/3
        for i,num in enumerate([9,10,11] if high else [0,1,2]):
            ok=1<=num<=10
            color=GREEN if ok else RED
            left=x+16+i*d
            c.box(left,y+60,d-6,116,'#e6f5eb' if ok else '#fde7e8',color,12)
            c.text(left+12,y+111,str(num),36,color,bold=True)
            c.text(left+12,y+151,t('да','иә') if ok else t('нет','жоқ'),20,color,bold=True)
        return y+198
    c.panels([False,True],draw)
    c.note(t('Да — число разрешено. Статус ставим после проверки сайта.','Иә — санға рұқсат бар. Мәртебені сайтты тексерген соң қой.'))

def pairwise_grid(c):
    t=c.tr
    names=[t('Утро','Таң'),t('Вечер','Кеш')],[t('Зал A','A залы'),t('Зал B','B залы')],[t('Карта','Карта'),t('Наличные','Қолма-қол')]
    cw=(c.w-48)/3
    for i,h in enumerate([t('Сеанс','Сеанс'),t('Зал','Зал'),t('Оплата','Төлем')]):
        c.text(30+i*cw,c.y+23,h,19,PURPLE,bold=True)
    c.y+=35
    for bits in [(0,0,0),(0,1,1),(1,0,1),(1,1,0)]:
        for j,bit in enumerate(bits):
            c.box(24+j*cw,c.y,cw-5,54,'#dfeee9' if bit else '#ece4fc','none',9)
            c.text(30+j*cw,c.y+35,names[j][bit],18 if c.mobile else 23,GREEN if bit else PURPLE,cw-12,True)
        c.y+=61
    c.y+=14
    c.note(t('Выбери любые два столбца. Все четыре сочетания есть.','Кез келген екі бағанды таңда. Төрт тіркестің бәрі бар.'))

def timeline(c):
    t=c.tr
    c.note(t('BUG-SRC-001 · «Дюна» не находится','BUG-SRC-001 · «Дюна» табылмады'))
    sequence(c,[('New → Open',t('Завели и назначили','Ашылды, жауапты бекітілді'),PURPLE),
                ('Cannot Reproduce',t('Уточни данные в комментарии','Пікірде деректерді нақтыла'),RED),
                ('In Progress → Fixed',t('Исправление в сборке','Түзету нұсқаға енді'),PURPLE),
                ('Retest → Closed',t('Повторили. Фильм найден.','Қайталадық. Фильм табылды.'),GREEN)])
    c.note(t('Trello · Activity — история. Write a comment — что проверил и что увидел.','Trello · Activity — тарих. Write a comment — не тексердің, не көрдің.'))

def network_row(c):
    t=c.tr
    sequence(c,[(t('Ментор','Ментор'),'90 '+t('ккал','ккал'),PURPLE),('Network → Preview','"calories": 90',GREEN),(t('Страница · размер M','Бет · M өлшемі'),'60 ккал',RED)])
    c.note(t('Сервер прислал 90. На экране 60. Сверь id и язык, проверь отображение.','Сервер 90 жіберді. Экранда 60. id мен тілді салыстыр, көрсетілуін тексер.'))

def connection_shot(c):
    t=c.tr
    x,y,w=24,c.y,c.w-48
    c.box(x,y,w,292)
    c.box(x+12,y+12,w-24,46,'#282c43','none',8)
    c.text(x+24,y+43,'GET   …/1.5/v1-demo',21,'#fff',bold=True)
    c.text(x+22,y+95,'Response',21,INK,bold=True)
    c.text(x+146,y+95,'200 OK  ·  84 ms',20,GREEN,bold=True)
    c.box(x+12,y+114,w-24,162,'#f4faf7',GREEN,10)
    for i,line in enumerate(['{','"version": "1.5",','"student": "v1-demo"','}']):
        mono(c,x+(44 if i in (1,2) else 26),y+148+i*34,[(line,INK)],20)
    c.y+=316
    c.note(t('1.6 · Проверка связи. В кадре видны адрес, код и оба поля ответа.','1.6 · Байланысты тексеру. Суретте мекенжай, код және жауаптың екі өрісі көрінеді.'),GREEN)
    c.note(t('Сделай свой снимок. Оставь номер шага в подписи. Скрой ключи доступа.','Өз экраныңды түсір. Сурет астына қадам нөмірін жаз. Қатынау кілттерін жасыр.'))

def bruno(c):
    t=c.tr
    c.box(24,c.y,c.w-48,64,'#282c43','none',12)
    c.text(39,c.y+41,'GET    /products/4?lang=ru',22,'#fff',bold=True)
    c.y+=78
    compare(c,[('01   /   Request','Params',t('lang = ru\nCtrl+Enter — отправить','lang = ru\nCtrl+Enter — жіберу'),PURPLE),
               ('02   /   Response','200 OK  ·  142 ms',t('Body → price = 1300\nHeaders → X-Request-Id','Body → price = 1300\nHeaders → X-Request-Id'),GREEN)])
    c.note(t('Фрагмент ответа. 1300 — число. "1300" — строка.','Жауап үзіндісі. 1300 — сан. "1300" — мәтін.'))

def methods_cart(c):
    t=c.tr
    sequence(c,[('GET /cart',t('Корзина пуста','Себет бос'),PURPLE),
                ('POST /cart/items','A × 2   ·   id = 4-S-0',GREEN),
                ('PATCH /cart/items/4-S-0','A × 4',GREEN),
                ('POST /cart/items','A × 4   +   B × 1',GREEN),
                ('DELETE /cart/items/4-S-0',t('204 · без тела','204 · денесіз'),PURPLE),
                ('GET /cart',t('Осталась B × 1','B × 1 қалды'),GREEN)])
    c.note(t('A и B — разные строки. Подставь id строки A из ответа.','A және B — бөлек жолдар. Жауаптан A жолының id мәнін қой.'))

def line_id(c):
    t=c.tr
    c.note(t('После сравнения каталогов вернись из qala 2.0 в qala 1.5. Ищем товар 4 размера S.','Каталогтарды салыстырған соң qala 2.0 ортасынан qala 1.5 ортасына орал. S өлшемді 4-тауарды іздейміз.'))
    compare(c,[('items[0]','3-M-0',t('Первый в списке. Другой товар и размер.','Тізімде бірінші. Тауар мен өлшем басқа.'),RED),
               ('items[1]','4-S-0',t('productId = 4, size = S\nЭто нужная строка.','productId = 4, size = S\nКеректі жол осы.'),GREEN)])
    c.note('Vars → Post Response → {{lineId}} = 4-S-0')
    c.note('DELETE /cart/items/4-S-0',GREEN)

def kept_cart(c):
    t=c.tr
    sequence(c,[('DELETE /cart',t('204 · пусто','204 · бос'),PURPLE),
                ('POST /cart/items',t('201 · добавили 2 шт.','201 · 2 дана қосылды'),GREEN),
                ('POST /cart/items  ·  quantity = 0','HTTP 400 · INVALID_QUANTITY',RED),
                ('GET /cart','HTTP 200 · quantity = 2',GREEN)])
    c.note(t('Обе единицы сохранились → Passed. Сверь также id строки и сумму.','Екі дана да сақталды → Passed. Жол id-і мен соманы да салыстыр.'),GREEN)

def diagnose(c):
    t=c.tr
    sequence(c,[(t('Не запустился','Іске қосылмады'),t('Папка, файл, команда','Папка, файл, команда'),PURPLE),
                ('Failed',t('Найди шаг, повтори вручную','Қадамды тауып, қолмен қайтала'),RED),
                ('Passed',t('Что проверяет expect?','expect нені тексереді?'),GREEN)])
    c.note(t('Сумму сравнивает тест. Удобство выбора места оценивает зритель.','Соманы тест салыстырады. Орын таңдаудың ыңғайын көрермен бағалайды.'))

def transfer(c):
    t=c.tr
    compare(c,[('TC-CIN-04',t('Ожидаем 6 000 ₸','6 000 ₸ күтеміз'),t('Обычное место 2 500 ₸ и VIP за 3 500 ₸. На экране 5 000 ₸.','Жай орын 2 500 ₸, VIP 3 500 ₸. Экранда 5 000 ₸.'),PURPLE),
               ('BUG-CIN-04',t('Разница 1 000 ₸','Айырма 1 000 ₸'),t('После выбора VIP итог занижен. Перенеси шаги и оба значения.','VIP таңдаған соң сома кем шықты. Қадамдар мен екі мәнді көшір.'),RED)])
    c.note(t('Добавь окружение, влияние и срочность. Сохрани оба документа.','Ортаны, әсерді және шұғылдықты қос. Екі құжатты да сақта.'))

def assertion(c):
    t=c.tr
    c.note(t('Правило — 6 000 ₸ за два места. На экране 5 000 ₸.','Ереже бойынша екі орын 6 000 ₸. Экранда 5 000 ₸.'))
    compare(c,[('toBeVisible()', 'Passed',t('Сумма видна. Значение пока не проверяли.','Сома көрінеді. Мәнін әлі тексермедік.'),GREEN),
               ('toHaveText("6 000 ₸")','Failed',t('Получили 5 000 ₸. Сверь места и правило, повтори вручную.','5 000 ₸ алдық. Орындар мен ережені тексеріп, қолмен қайтала.'),RED)])
    c.note(t('Цель теста — проверить сумму. Причину выясни по фактам.','Тест мақсаты — соманы тексеру. Себебін дерекпен анықта.'))

# Each caption anchors a picture to the actual lesson sentence or filled sample.
SPECS = {
1:[('cart-menu',first_check,('До и после клика','Басқанға дейін және кейін'),('Сначала записали ожидание. Затем нажали «В меню» и сравнили результат.','Алдымен күтілетін нәтижені жаздық. Содан кейін «Мәзірге» басып, нәтижені салыстырдық.')),
   ('results',results,('Сравниваем ожидание и факт','Күту мен нақты нәтижені салыстырамыз'),('Если открылась другая страница, запиши её название.','Басқа бет ашылса, оның атауын жаз.'))],
2:[('checklist',six_checks,('Шесть проверок латте','Латтені алты рет тексеру'),('Пункты 1–3 даны, 4–6 добавлены. В учебном примере сумма не пересчиталась.','1–3 берілген, 4–6 қосылды. Оқу мысалында сома қайта есептелмеді.')),
   ('check-vs-case',check_vs_case,('Чек-лист и тест-кейс','Чек-лист пен тест-кейс'),('В кейсе есть шаги для повторения.','Кейсте қайталау қадамдары бар.'))],
3:[('steps-data',two_cases,('Два кейса, одно изменение','Екі кейс, бір өзгеріс'),('Начало одинаковое. Количество меняется с 1 на 2, сумма с 500 на 1 000 ₸.','Бастапқы күй бірдей. Саны 1-ден 2-ге, сома 500-ден 1 000 ₸-ге өзгереді.')),
   ('repeatable',repeatable,('Коллега сможет повторить?','Әріптес қайталай ала ма?'),('Укажи товар, количество и кнопку.','Тауарды, санын және түймені көрсет.'))],
4:[('bakery-count',bakery_count,('Бытовой пример · Одно нажатие «+»','Күнделікті мысал · «+» түймесін бір рет басу'),('Была одна булочка. После одного нажатия ожидали две, получили три.','Бір тоқаш болды. Бір рет басқанда екі тоқаш күтіп едік, үшеу болды.')),
   ('cinema',cinema,('Баг из образца: поиск «Дюна»','Мысалдағы баг: «Дюна» іздеуі'),('Вымышленный кинотеатр из баг-репорта: одинаковый поиск даёт разные результаты из-за регистра.','Баг-репорттағы ойдан шығарылған кинотеатр: бір іздеу регистрге байланысты әртүрлі нәтиже береді.')),
   ('severity',severity,('Влияние и срочность — разные вещи','Әсері мен шұғылдығы — бөлек ұғымдар'),('Опечатка перед рекламой: небольшое влияние может сочетаться с высокой срочностью. Оценки примерные.','Жарнама алдындағы әріп қатесі: аз әсер мен жоғары шұғылдық бірге болуы мүмкін. Бағалар шартты.')),
   ('context',context,('Одинаковая ошибка — разное влияние','Бір қате — әртүрлі әсер'),('Продукт, обходной путь, число затронутых людей и сроки меняют оценку. Шкалу и ответственных уточняем в команде.','Өнім, айналып өту жолы, зардап шеккендер саны мен мерзім бағаға әсер етеді. Шкала мен жауаптыларды командадан нақтылаймыз.'))],
5:[('form',form,('Пустое обязательное поле','Бос міндетті өріс'),('Учебные формы: в негативной проверке пустое только имя, остальные обязательные поля заполнены.','Оқу формалары: негативтік тексеруде тек аты бос, қалған міндетті өрістер толтырылған.')),
   ('negative',negative,('Почему правильный отказ — Passed','Дұрыс бас тарту неге Passed'),('Это ожидаемое поведение по ORD-01, а не найденный баг кофейни. Сравниваем оба результата.','Бұл — кофеханада табылған баг емес, ORD-01 бойынша күтілетін әрекет. Екі нәтижені салыстырамыз.')),
   ('input-types',input_types,('Когда отказ означает успех','Бас тарту қашан дұрыс?'),('Пустое имя отклонено по правилу. Внешние пробелы разрешены.','Бос есім ережеге сай қабылданбады. Шеткі бос орынға рұқсат бар.'))],
6:[('quantity',edges,('Билеты от 1 до 10 включительно','1-ден 10-ға дейін билет'),('На каждом краю три значения. Проверяем 0, 1, 2 и 9, 10, 11.','Әр шекте үш мән. 0, 1, 2 және 9, 10, 11 мәндерін тексереміз.')),
   ('pairwise',pairwise_grid,('Три параметра, четыре проверки','Үш параметр, төрт тексеру'),('В учебном кинотеатре добавили способ оплаты. Покрыты все пары, но не все тройки.','Оқу кинотеатрында төлем тәсілін қостық. Барлық жұп қамтылды, бірақ барлық үштік қамтылмады.'))],
7:[('ambiguous',ambiguous,('Как уточнить слово «быстро»','«Жылдам» сөзін қалай нақтылаймыз?'),('В кинотеатре спросили, сколько секунд ждать. Ментор уточнил — до двух секунд.','Кинотеатрда қанша секунд күту керегін сұрадық. Ментор екі секундқа дейін деп нақтылады.')),
   ('search-pair',search_pair,('Один запрос на двух экранах','Екі экрандағы бір сұрау'),('По запросу «дюна» на макете есть фильм, на сайте список пуст. Надписи на кнопках тоже различаются.','«дюна» деп іздегенде макетте фильм бар, сайтта тізім бос. Түймелердегі жазулар да әртүрлі.')),
   ('uiux',uiux,('UI и UX одной корзины','Бір себеттің UI және UX жақтары'),('UI — что видно. UX — понятно ли, куда нажать дальше.','UI — не көрінеді. UX — әрі қарай не басу керегі түсінікті ме?'))],
8:[('board',timeline,('История карточки Trello','Trello карточкасының тарихы'),('В кинотеатре уточнили регистр запроса в комментарии. После исправления повторили поиск.','Кинотеатр мысалында сұрау регистрін пікірде нақтыладық. Түзетуден кейін іздеуді қайталадық.'))],
9:[('devtools-open',devtools_open,('Как открыть DevTools и что где','DevTools-ты қалай ашу және не қайда'),('F12 открывает DevTools. Слева — выбор элемента и режим телефона, дальше — вкладки, справа — ошибки и настройки. Иконки — как в Chrome.','F12 DevTools-ты ашады. Сол жақта — элементті таңдау мен телефон режимі, әрі қарай — қойындылар, оң жақта — қателер мен баптаулар. Белгішелер — Chrome-дағыдай.')),
   ('devtools-elements',devtools_elements,('Elements: код страницы','Elements: беттің коды'),('Учебный кинотеатр: стрелкой выбираем название, правим текст и убираем disabled. После F5 всё вернётся.','Оқу кинотеатры: көрсеткімен атауды таңдаймыз, мәтінді түзетіп, disabled-ті алып тастаймыз. F5-тен кейін бәрі қайтады.')),
   ('devtools-console',devtools_console,('Console: ошибки и команды','Console: қателер мен командалар'),('Красная строка — ошибка с файлом и номером строки. Внизу печатаем команду, Enter — ответ ниже.','Қызыл жол — файл мен жол нөмірі бар қате. Төменде команда жазамыз, Enter — жауап астында.')),
   ('devtools-network',devtools_network,('Network: запрос и ответ сервера','Network: сұрау және сервер жауабы'),('Фильтр по адресу, F5, клик по запросу: Headers — метод, адрес и код; Preview — что прислал сервер.','Мекенжай бойынша сүзгі, F5, сұрауды бас: Headers — әдіс, мекенжай және код; Preview — сервер не жіберді.')),
   ('devtools-more',devtools_more,('Другие вкладки: Sources, Application, Security','Басқа қойындылар: Sources, Application, Security'),('Sources — файлы кода, Application — что сайт хранит в браузере, Security — защищено ли соединение, Lighthouse — отчёт о качестве.','Sources — код файлдары, Application — сайт браузерде не сақтайды, Security — байланыс қорғалған ба, Lighthouse — сапа есебі.')),
   ('api-flow',api_flow,('Как браузер получает меню через API','Браузер API арқылы мәзірді қалай алады'),('Браузер просит каталог, сервер возвращает ответ. API — интерфейс и правила такого обмена; схема упрощена.','Браузер каталогты сұрайды, сервер жауап береді. API — осы алмасудың интерфейсі мен ережелері; сызба жеңілдетілген.')),
   ('network-compare',network_row,('Одно поле, три источника','Бір өріс, үш дереккөз'),('В учебном примере сервер вернул 90 ккал, а на экране 60. Проверяем отображение.','Мысалда сервер 90 ккал қайтарды, экранда 60. Көрсетілуін тексереміз.'))],
10:[('bruno',bruno,('Bruno · запрос и ответ','Bruno · сұрау және жауап'),('Схема окна. Найди метод, параметры, код, время, тело и заголовки.','Терезе сызбасы. Әдіс, параметр, код, уақыт, дене және тақырыптарды тап.')),
    ('connection-shot',connection_shot,('Скриншот 1.6 · Что выделить','1.6 скриншоты · Нені белгілеу керек?'),('Учебный снимок Bruno. В рамке поля version и student. Адрес сокращён, значения условные.','Bruno терезесінің оқу үлгісі. Жақтауда version және student өрістері бар. Мекенжай қысқартылған, мәндер шартты.')),
    ('api-responses',api_responses,('Ответ API · фрагменты','API жауабының үзінділері'),('Для отсутствующего товара ожидаем 404. В полной карточке сверь все 9 полей API-02.','Жоқ тауар үшін 404 күтеміз. Толық карточкадағы 9 өрісті API-02 бойынша салыстыр.'))],
11:[('api-methods',methods_cart,('Как меняется корзина','Себет қалай өзгереді?'),('PATCH меняет количество A. После DELETE одной строки B остаётся. Подтверди через GET.','PATCH арқылы A санын өзгертеміз. A жолын жойғанда B қалады. GET арқылы тексер.'))],
12:[('api-ids',line_id,('Как выбрать id строки','Жол id мәнін таңдау'),('items[0] указывает на первую позицию. Убедись, что она твоя, прежде чем использовать lineId.','items[0] бірінші жолды көрсетеді. lineId қолданар алдында сол жол керекті тауарға тиесілі екенін тексер.'))],
13:[('api-negative-quantity',kept_cart,('После отказа остались 2 штуки','Бас тартқаннан кейін 2 дана қалды'),('Для примера берём quantity 0. Ожидаемый код для своего случая определи по API-03.','Мысал үшін quantity 0 аламыз. Өз жағдайыңның кодын API-03 арқылы анықта.'))],
14:[('playwright-run', run_passed, ('Автотест: действие и проверка', 'Автотест: әрекет және тексеру'),
     ('Проверочный тест проекта: page.goto открывает меню, expect проверяет заголовок. Совпало — в терминале 1 passed.',
      'Жобаның тексеру тесті: page.goto мәзірді ашады, expect тақырыпты тексереді. Сәйкес келді — терминалда 1 passed.')),
    ('playwright-failed', run_failed, ('Тест упал: что ждал и что получил', 'Тест құлады: не күтті және не алды'),
     ('Учебный кинотеатр из образца: тест ждал 2 выбранных места, получил 1. Кто ошибся, решает правило CIN-04, а не сам тест.',
      'Үлгідегі оқу кинотеатры: тест 2 таңдалған орын күтті, 1 алды. Кім қателескенін тест емес, CIN-04 ережесі шешеді.')),
    ('diagnose',diagnose,('Разбери результат запуска','Іске қосу нәтижесін талда'),('Начни с первого сообщения и сверь проверяемое правило.','Алғашқы хабарламадан баста, тексерілетін ережені салыстыр.'))],
15:[('case-to-report',transfer,('Из тест-кейса в баг-репорт','Тест-кейстен баг-репортқа'),('В примере с билетами шаги, ожидание и факт переходят в отчёт.','Билет мысалында қадамдар, күтілетін және нақты нәтиже есепке көшеді.'))],
16:[('check-value',assertion,('Видимость или точная сумма?','Көрінуі ме, нақты сома ма?'),('Проверка видимости пройдёт и с неверной суммой. Сравни значение с правилом.','Сома қате болса да, көріну тексеруі өтеді. Мәнді ережемен салыстыр.'))]
}

manifest={}
for n,specs in SPECS.items():
    manifest[f'qa-{n}']={'ru':[],'kz':[]}
    for name,draw,titles,captions in specs:
        for i,lang in enumerate(['ru','kz']):
            images=[]
            for mobile in [False,True]:
                c=Canvas(mobile,lang,titles[i]);draw(c);images.append(c.save(name))
            xml=ET.parse(ROOT/images[0])
            words=' '.join(node.text or '' for node in xml.iter() if node.tag.endswith('}text'))
            refs=sorted(set(re.findall(r'(?<![A-Za-z0-9_])[A-Z][A-Z0-9]{1,5}(?![A-Za-z0-9_])',words)))
            manifest[f'qa-{n}'][lang].append({'src':images[0]+'?v=6','mobile':images[1]+'?v=6','title':titles[i],'alt':titles[i]+'. '+captions[i],'caption':captions[i],'referenceCodes':refs})

# Preserve the independent exercise mockup and the existing lifecycle reference.
for n,stem,title,caption in [
    (7,'lesson-mockup-cart',('Тренировочный макет','Жаттығу макеті'),('Сравни с CRT-05 для тренировки. Для сдачи открой макет своего варианта в задаче 2.','Жаттығу үшін CRT-05 ережесімен салыстыр. Тапсыру үшін 2-тапсырмадағы өз нұсқаңның макетін аш.')),
    (8,'lesson-bug-lifecycle',('Путь бага по статусам','Багтың мәртебелер бойынша жолы'),('После Fixed тестировщик проверяет исправление: Closed или Reopened. Набор статусов зависит от команды.','Fixed-тен кейін тестілеуші түзетуді тексереді: Closed не Reopened. Мәртебелер жиыны командаға байланысты.'))]:
    for i,lang in enumerate(['ru','kz']):
        slide={'src':f'img/{stem}-{lang}.svg','title':title[i],'alt':title[i]+'. '+caption[i],'caption':caption[i]}
        if n==7:manifest[f'qa-{n}'][lang].insert(0,slide)
        else:manifest[f'qa-{n}'][lang].append(slide)

# Screenshots correspond to worked examples. Only step numbers shared by all variants are used.
# The third value is the task number where the example can also be opened inline.
screens = [
    (1, 'menu', 3, 'Результат перехода', 'Өту нәтижесі',
     'После нажатия «В меню» видны заголовок и карточки. Для отчёта оставь в кадре результат действия.',
     '«Мәзірге» түймесін басқанда тақырып пен карточкалар көрінеді. Әрекет нәтижесін кадрда қалдыр.'),
    (2, 'latte', 3, 'Пункт 6 · Две чашки по 1 300 ₸', '6-тармақ · Әрқайсысы 1 300 ₸ болатын екі стақан',
     'На учебном экране видны цена, количество и итог. В строке Failed укажи, что ждал 2 600 ₸, а осталось 1 300 ₸.',
     'Оқу экранында баға, сан және сома көрінеді. Failed жолына 2 600 ₸ күткеніңді, бірақ 1 300 ₸ қалғанын жаз.'),
    (3, 'roll', 2, 'Второй тест-кейс пекарни', 'Наубайханадағы екінші тест-кейс',
     'Товар и количество перенеси в данные, итог — в фактический результат. Для этой пары достаточно заполнить шаблон.',
     'Тауар мен санын деректерге, соманы нақты нәтижеге жаз. Бұл сабақта үлгіні толтыру жеткілікті.'),
    (4, 'search', 1, 'Баг-репорт · Что видно на снимке', 'Баг-репорт · Суретте не көрінеді?',
     'Оставь в кадре запрос «Дюна» и ответ. Сколько раз повторилась ошибка и что получилось со строчной буквы, укажи в отчёте.',
     'Кадрда «Дюна» сұрауы мен жауабын қалдыр. Қате неше рет қайталанғанын және кіші әріппен іздеу нәтижесін есепке жаз.'),
    (5, 'seven', 2, 'Кинотеатр · Приняты семь билетов', 'Кинотеатр · Жеті билет рәсімделді',
     'В этом примере разрешено до шести мест. Видны семь выбранных мест и подтверждение. Негативная проверка получила Failed.',
     'Бұл мысалда алты орынға дейін рұқсат бар. Жеті орын мен тапсырыстың расталғаны көрінеді. Теріс тексеру нәтижесі — Failed.'),
    (6, 'limit', 3, 'Граница · Отказ на допустимом значении', 'Шекара · Рұқсат етілген мән қабылданбады',
     'По условию этого примера разрешено от 1 до 10. В кадре видны число 10 и текст отказа. Если расхождения нет, перечисли проверенные значения.',
     'Бұл мысалда 1-ден 10-ға дейін рұқсат бар. Кадрда 10 саны мен қате мәтіні көрінеді. Айырмашылық болмаса, тексерген мәндерді жаз.'),
    (7, 'compare', 2, 'Поиск · Макет и экран', 'Іздеу · Макет пен экран',
     'Одинаковый запрос «дюна». Сравни выдачу и надписи на кнопках. Для задания открой макет своего варианта и сними свой экран.',
     'Сұрау бірдей — «дюна». Нәтижелер мен түйме мәтіндерін салыстыр. Тапсырмада өз нұсқаңның макетін ашып, өз экраныңды түсір.'),
    (8, 'card', 1, '1.8 · Открытая карточка', '1.8 · Ашық карточка',
     'На учебном макете видны заголовок, две метки, описание и вложение. Разверни карточку перед снимком.',
     'Оқу макетінде тақырып, екі белгі, сипаттама және тіркелген сурет көрінеді. Суретке түсірмес бұрын карточканы аш.'),
    (8, 'history', 2, 'Карточка · Комментарий и история', 'Карточка · Пікір және тарих',
     'Учебный макет. В Trello открой Activity и покажи переходы между статусами и свой комментарий. Номер снимка возьми из своего шага.',
     'Оқу макеті. Trello-да Activity бөлімін ашып, мәртебе өзгерістерін және өз пікіріңді көрсет. Сурет нөмірін өз қадамыңнан ал.'),
    (9, 'wrap', 1, '1.4 · После замены текста', '1.4 · Мәтінді өзгерткеннен кейін',
     'В кадре длинный заголовок и кнопка под ним. Проверь, можно ли прочесть текст и нажать кнопку.',
     'Кадрда ұзын тақырып пен оның астындағы түйме бар. Мәтінді оқуға, түймені басуға болатынын тексер.'),
    (9, 'console', 2, '2.3 · Console и источник ошибки', '2.3 · Console және қате көзі',
     'В первой строке видны ошибка и cinema.js:214. Ниже пример отдельной проверки количества мест. Для второго снимка используй команду и номер шага своего варианта.',
     'Бірінші жолда қате мен cinema.js:214 көрінеді. Төменде орын санын тексеру мысалы бар. Екінші суретке өз нұсқаңдағы команда мен қадам нөмірін қолдан.'),
    (9, 'headers', 3, '3.2 · Network → Headers', '3.2 · Network → Headers',
     'Первый кадр. Оставь выбранный запрос, Request URL, Request Method и Status Code. Здесь выбран учебный фильм 7.',
     'Бірінші кадрда таңдалған сұрауды, Request URL, Request Method және Status Code жолдарын қалдыр. Мысалда 7-фильм таңдалған.'),
    (9, 'preview', 3, '3.2 · Network → Preview', '3.2 · Network → Preview',
     'Второй кадр того же запроса. Раскрой ответ. В примере age равен 18. В своём варианте сверь все шесть полей с экраном и данными ментора.',
     'Сол сұраудың екінші кадры. Жауапты аш. Мысалда age мәні 18. Өз нұсқаңда алты өрісті экранмен және ментордың деректерімен салыстыр.'),
    (10, 'check', 1, '1.6 · Проверка связи в Bruno', '1.6 · Bruno-да байланысты тексеру',
     'Учебный сервер. Оставь в кадре GET, адрес, 200 OK и поля version и student. Для своей работы возьми адрес из задания.',
     'Оқу сервері. Кадрда GET, мекенжай, 200 OK, version және student өрістерін қалдыр. Өз жұмысыңа тапсырмадағы мекенжайды ал.'),
    (10, 'film', 2, '2.2 · Карточка фильма', '2.2 · Фильм карточкасы',
     'Вверху видны код, время и размер ответа. Внизу девять полей. Кавычки у duration показывают, что пришёл текст. Время каждого запроса может отличаться.',
     'Жоғарыда жауап коды, уақыты мен көлемі, төменде тоғыз өріс көрінеді. duration мәні тырнақшада, демек мәтін келді. Сұрау уақыты өзгеруі мүмкін.'),
    (10, 'response-headers', 3, '3.4 · Заголовки ответа', '3.4 · Жауап тақырыптары',
     'Открой Headers справа, рядом с Response. Сними названия заголовков и их значения. Скрой личные данные.',
     'Оң жақта Response жанындағы Headers қойындысын аш. Тақырып атаулары мен мәндерін түсір. Жеке деректерді жасыр.'),
    (11, 'booking', 1, '1.4 · POST и новая строка', '1.4 · POST және жаңа жол',
     'В примере фитнес-клуба справа видны код 201 и созданная строка 12-AM. Сохрани id из своего ответа для следующих действий.',
     'Фитнес-клуб мысалында оң жақта 201 коды және жаңа 12-AM жолы көрінеді. Келесі әрекеттер үшін өз жауабыңдағы id мәнін сақта.'),
    (11, 'patch', 2, '2.2 · Изменение количества', '2.2 · Санды өзгерту',
     'Адрес указывает на ту же строку 12-AM. В ответе проверь seats и total. Затем перечитай данные через GET.',
     'Мекенжай сол 12-AM жолын көрсетеді. Жауаптағы seats пен total мәндерін тексер. Содан кейін GET арқылы деректерді қайта оқы.'),
    (11, 'reject', 2, '2.4 · Причина отказа', '2.4 · Бас тарту себебі',
     'При попытке указать ноль мест сохрани код ответа и error.code. Отдельно проверь, что сохранилось.',
     'Орын санын нөлге өзгертпек болғанда жауап кодын және error.code мәнін түсір. Ненің сақталғанын бөлек тексер.'),
    (11, 'remaining', 2, '2.5 · GET после отказа', '2.5 · Бас тартудан кейінгі GET',
     'В ответе фитнес-клуба найди строку 12-AM и сравни число мест и сумму с успешным PATCH.',
     'Фитнес-клуб жауабынан 12-AM жолын тап. Орын саны мен соманы сәтті PATCH жауабымен салыстыр.'),
    (11, 'after', 3, '3.3 · Какая строка осталась?', '3.3 · Қай жол қалды?',
     'В образце запросили удаление 12-AM. Перечитай список и сравни оставшийся id с тем, что стоял в адресе DELETE. Одного кода ответа мало.',
     'Мысалда 12-AM жолын жою сұралды. Тізімді қайта оқып, қалған id мәнін DELETE мекенжайындағы мәнмен салыстыр. Жауап кодының өзі жеткіліксіз.'),
    (12, 'variables', 1, '1.2 · Окружение и переменные', '1.2 · Орта және айнымалылар',
     'На снимке видны имя окружения cinema test и таблица Variables. Покажи своё окружение и нужные переменные. Не включай вкладку Secrets.',
     'Суретте cinema test ортасының атауы мен Variables кестесі көрінеді. Өз ортаң мен қажетті айнымалыларды көрсет. Secrets қойындысын түсірме.'),
    (12, 'seat', 2, '2.2 · Откуда брать id', '2.2 · id мәнін қайдан аламыз?',
     'В учебном кинотеатре id брони равен 7-5-12. Найди идентификатор нужной строки в своём ответе и сохрани его в переменную.',
     'Оқу кинотеатрында броньның id мәні — 7-5-12. Өз жауабыңнан керекті жолдың идентификаторын тауып, айнымалыға сақта.'),
    (12, 'role', 3, '3.4 · Проверка прав', '3.4 · Құқықты тексеру',
     'Здесь показан ответ кинотеатра для зрителя. Оставь статус и тело ответа. Токен, пароль и вкладку Auth в кадр не включай.',
     'Кинотеатрдың көрерменге берген жауабы. Кадрда мәртебе мен жауап денесін қалдыр. Токен, құпиясөз және Auth қойындысы көрінбесін.'),
    (13, 'row', 1, '1.4 · Несуществующий ряд', '1.4 · Жоқ қатар',
     'В кинотеатре запрос отклонён. Сравни статус и код ошибки с ожиданием, которое записал до отправки.',
     'Кинотеатр сұрауды қабылдамады. Мәртебе мен қате кодын сұрау жібермей тұрып жазған күтілетін нәтижемен салыстыр.'),
    (13, 'order', 1, '1.5 · Бронь после отказа', '1.5 · Бас тартудан кейінгі бронь',
     'Отдельный GET показывает два билета в ряду 5. Сверь их с состоянием до негативной проверки.',
     'Бөлек GET жауабында 5-қатардағы екі билет көрінеді. Теріс тексеруге дейінгі күймен салыстыр.'),
    (13, 'runner', 3, '3.2 · Итог Run в Bruno', '3.2 · Bruno-дағы Run нәтижесі',
     'Вверху видно, сколько проверок прошли и сколько упали. В строке Limit ожидали 201, получили 400. Число проверок твоей коллекции может отличаться.',
     'Жоғарыда сәтті және сәтсіз тексерулер саны көрінеді. Limit жолында 201 күттік, 400 келді. Өз коллекцияңдағы тексеру саны өзгеше болуы мүмкін.'),
    (13, 'count', 3, '3.3 · Ответ с расхождением', '3.3 · Сәйкессіздік бар жауап',
     'В этом примере шесть мест разрешены, а пришло 400. В своей работе покажи спорный ответ или итоговый GET, если всё совпало.',
     'Мысалда алты орынға рұқсат бар, бірақ 400 коды келді. Өз жұмысыңда сәйкес келмеген жауапты, бәрі сәйкес болса соңғы GET нәтижесін көрсет.'),
    (14, 'seats', 2, '2.4 · Отчёт Playwright', '2.4 · Playwright есебі',
     'В учебном отчёте видны имя теста и Errors. Ожидали два места, получили одно. Проверь шаги и версию перед выводом.',
     'Оқу есебінде тест атауы және Errors бөлімі көрінеді. Екі орын күттік, біреуін алдық. Қорытындыға дейін қадамдар мен нұсқаны тексер.'),
    (15, 'vip', 1, '1.4 · Оба места и итог', '1.4 · Екі орын және жалпы сома',
     'В первом кадре оставь выбранные места, цены и итог. Так другой человек сможет проверить расчёт.',
     'Бірінші кадрда таңдалған орындарды, бағаларды және соманы қалдыр. Басқа адам есепті тексере алады.'),
    (15, 'vip-marked', 2, '2.1 · Отметка для разработчика', '2.1 · Әзірлеушіге арналған белгі',
     'Выдели на снимке фактическую сумму. Цены обеих позиций оставь видимыми. Ожидаемую сумму добавь в отчёт.',
     'Суретте нақты соманы белгіле. Екі баға да көрінсін. Күтілетін соманы есепке жаз.'),
    (16, 'total', 3, '3.6 · Expected и Received', '3.6 · Expected және Received',
     'Пример отчёта Playwright. Видно, какое значение сравнивал тест и что получил. Название файла в твоём запуске будет другим.',
     'Playwright есебінің үлгісі. Тест қандай мәнді салыстырғаны және не алғаны көрінеді. Өз тестіңнің файл атауы өзгеше болады.'),
    (16, 'test-steps', 3, '3.6 · Test Steps', '3.6 · Test Steps',
     'Оба клика прошли, ошибка появилась на expect. Для своего снимка открой шаг проверки. При успешном запуске покажи его результат.',
     'Екі басу да орындалды, қате expect қадамында шықты. Өз суретің үшін тексеру қадамын аш. Тест сәтті өтсе, нәтижесін көрсет.'),
    (17, "test-steps", 1, "Где произошёл сбой", "Қате қайда шықты",
     "Оба клика выполнены. Открой первый красный expect и проверь состояние до и после шага в Trace.",
     "Екі басу да орындалды. Алғашқы қызыл expect қадамын аш. Trace ішінен қадамға дейінгі және кейінгі күйді тексер."),
    (17, "total", 2, "Ошибка сравнения", "Салыстыру қатесі",
     "Сравни ожидаемую сумму с фактом. При опечатке в локаторе тест может вообще не дойти до сравнения.",
     "Күтілетін соманы нақты нәтижемен салыстыр. Локаторда қате болса, тест салыстыруға жетпеуі мүмкін."),
    (18, "risk-plan", 2, "Как уместить план в два часа", "Жоспарды екі сағатқа қалай сыйғызуға болады",
     "На действия ушло 85 минут бюджета. Ещё 35 нужны на подготовку, доказательства и резерв.",
     "Әрекеттерге 85 минут бөлінді. Дайындық, дәлелдер және уақыт қорына тағы 35 минут керек."),
    (19, "audit-ai", 2, "Что оставить из ответа ИИ", "ЖИ жауабынан нені алу керек",
     "Найди источник каждого ожидания. Скидку нельзя проверить по правилу количества. Замени её попыткой превысить лимит.",
     "Әр күтілетін нәтижеге негіз тап. Сан ережесімен жеңілдікті тексере алмайсың. Оның орнына шектен асып көр."),
    (20, "seven", 1, "Лимит и фактический заказ", "Шек пен нақты тапсырыс",
     "В заказе видно семь билетов при лимите шесть. Зафиксируй версию, данные и шаги отдельно от снимка.",
     "Шек алты болса да, тапсырыста жеті билет бар. Нұсқа, деректер мен қадамдарды суреттен бөлек жаз."),
    (21, "project-five-map", 1, "Карта и риски проекта", "Жоба картасы мен тәуекелдер",
     "На карте кинотеатра найди шаг, от которого зависит сумма заказа. На своей карте отметь риск, правило и участок, который проверяешь лично.",
     "Кинотеатр картасынан тапсырыс сомасына әсер ететін қадамды тап. Өз картаңда тәуекелді, ережені және өзің тексеретін бөлікті белгіле."),
    (21, "wrap", 3, "Проверка узкого экрана", "Тар экранды тексеру",
     "Проверь доступность действия на узком экране. В отчёте укажи ширину и способ проверки.",
     "Тар экранда әрекетті орындауға бола ма? Есепке экран ені мен тексеру тәсілін жаз."),
    (22, "film", 2, "Ответ Bruno", "Bruno жауабы",
     "GET /films/7 вернул 200 и базовую цену 2 500. Сравнивай с ценой обычного места того же сеанса.",
     "GET /films/7 жауабында 200 коды мен 2 500 базалық бағасы бар. Сол сеанстың жай орын бағасымен салыстыр."),
    (22, "vip", 2, "Цена на странице", "Беттегі баға",
     "Обычное место стоит 2 500 ₸. Цена VIP и сумма заказа — отдельные проверки.",
     "Жай орын 2 500 ₸ тұрады. VIP бағасы мен жалпы соманы бөлек тексер."),
    (23, "vip-marked", 3, "Повтори точные условия", "Дәл сол шарттарды қайтала",
     "Укажи сеанс и оба места. Сверь 2 500 + 3 500 с итогом. При ретесте приложи новый снимок и версию.",
     "Сеанс пен екі орынды ата. 2 500 + 3 500 мәнін сомамен салыстыр. Қайта тексергенде жаңа сурет пен нұсқаны тірке."),
    (24, "project-five-release", 3, "Один баг в нескольких проверках", "Бірнеше тексеруде анықталған бір баг",
     "Здесь итоги всего проекта. В упражнении запиши только свои три результата. Проверь, не указывают ли несколько неудачных проверок на один баг.",
     "Мұнда бүкіл жобаның қорытындысы берілген. Жаттығуда өзің орындаған үш тексерудің нәтижесін ғана жаз. Бірнеше сәтсіз тексерудің себебі бір баг болуы мүмкін екенін ескер."),
    (25, "project-five-map", 3, "Слайд 1. Карта и риски", "1-слайд. Карта мен тәуекелдер",
     "0:00–0:25. Начни с карты. Назови свою часть работы, версию и окружение. Покажи, где ошибка в цене повлияет на покупателя.",
     "0:00–0:25. Картадан баста. Өз үлесіңді, нұсқаны және тексеру ортасын ата. Бағадағы қате қай қадамда сатып алушыға әсер ететінін көрсет."),
    (25, "project-five-checks", 3, "Слайд 2. Чек-лист и кейсы", "2-слайд. Чек-лист пен кейстер",
     "0:25–0:55. Покажи 10 проверок и 5 кейсов. На одном примере объясни выбор тестовых данных и техники. Слайды 3–5 смотри в паре 26.",
     "0:25–0:55. 10 тексеру мен 5 кейсті көрсет. Бір мысал арқылы тест деректері мен техниканы неге таңдағаныңды түсіндір. 3–5-слайдтарды 26-сабақтан қара."),
    (26, "project-five-bug", 2, "Слайд 3. Баг и снимок", "3-слайд. Баг пен скриншот",
     "0:55–1:35. После карты и проверок из пары 25 покажи BUG-8. На снимке сравни сумму на экране с ценой двух мест по правилу.",
     "0:55–1:35. 25-сабақтағы карта мен тексерулерден кейін BUG-8 багын көрсет. Скриншоттағы соманы ереже бойынша екі орынның жалпы бағасымен салыстыр."),
    (26, "project-five-api", 2, "Слайд 4. Что вернул сервер и что показал сайт", "4-слайд. Сервер жауабы мен экрандағы сома",
     "1:35–2:15. Найди заказ № 42. Почему проверка ответа сервера прошла, а проверка суммы на экране нашла ошибку? Покажи строку кода, которая сравнивает суммы.",
     "1:35–2:15. № 42 тапсырысты тап. Сервер жауабын тексерген тест неліктен өтті, ал экрандағы соманы тексерген тест неге қате тапты? Сомаларды салыстыратын код жолын көрсет."),
    (26, "project-five-release", 2, "Слайд 5. Решение о выпуске", "5-слайд. Нұсқаны шығару туралы шешім",
     "2:15–3:00. Объясни, почему в сводке один баг. Назови решение и покажи, что повторишь при ретесте и регрессии. В 3:00 переходи к вопросам.",
     "2:15–3:00. Қорытындыда неліктен бір ғана баг бар екенін түсіндір. Шешіміңді айт. Қайта тексеру мен регрессия кезінде нені тексеретініңді көрсет. 3:00-де сұрақтарға көш.")
]

# Keep complementary diagrams. Superseded slides stay on disk for older links.
omit = {
    1: ['results'], 3: ['repeatable'], 4: ['cinema'], 5: ['form','negative'],
    7: ['lesson-mockup-cart','search-pair'], 9: ['devtools-more','devtools-network','network-compare','devtools-console'],
    10: ['connection-shot','api-responses'], 14: ['playwright-failed']
}
# Number of diagrams retained in front of the screenshots.
insert_after = {2:1,3:1,4:1,6:1,8:1,9:2,11:1,12:1,13:1,14:1,16:1}
for i,lang in enumerate(['ru','kz']):
    for n in range(1,27):
        key=f'qa-{n}'
        old=manifest.setdefault(key, {'ru': [], 'kz': []})[lang]
        keep=[s for s in old if not any('/'+stem+'-' in s['src'] for stem in omit.get(n,[]))]
        shots=[]
        for number,stem,task,ru,kz,descr_ru,descr_kz in screens:
            if number != n: continue
            file=OUT/'screens'/f'{stem}-{lang}.png'
            if not file.exists(): file=OUT/'screens'/f'{stem}.png'
            if not file.exists(): raise FileNotFoundError(file)
            title,caption=(ru,descr_ru) if lang=='ru' else (kz,descr_kz)
            shots.append(dict(src=file.relative_to(ROOT).as_posix(),title=title,alt=title+'. '+caption,
                              caption=caption,task=task,referenceCodes=[]))
        at=insert_after.get(n,0)
        manifest[key][lang]=keep[:at]+shots+keep[at:]

(ROOT/'js/learn/illustration-data.js').write_text('/* Original diagrams, CC0. For screenshot sources see docs/lesson-illustrations.md; devtools-* slides use Chrome DevTools icons, BSD-3-Clause (scripts/devtools-icons/LICENSE). Generated by scripts/build-lesson-illustrations.py. */\nwindow.LEARN_ILLUSTRATIONS = '+json.dumps(manifest,ensure_ascii=False,indent=2)+';\n',encoding='utf8')
print(f'Built {sum(len(v["ru"]) for v in manifest.values())} bilingual slides for pairs 1–26; responsive originals are CC0.')
