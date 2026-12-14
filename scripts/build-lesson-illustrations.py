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

def cart_menu(c):
    def draw(x,y,w,which):
        q=screen(c,x,y,w,c.tr('qala coffe · Корзина','qala coffe · Себет') if which==0 else c.tr('qala coffe · Меню','qala coffe · Мәзір'))
        if which==0:
            c.text(x+20,q,c.tr('Корзина пуста','Себет бос'),28,INK,w-40,bold=True)
            c.button(x+20,q+35,160,c.tr('В меню →','Мәзірге →'))
            c.text(x+20,q+118,c.tr('1. Нажали ссылку','1. Сілтемені бастық'),24,PURPLE,w-40)
        else:
            c.coffee(x+20,q-12);c.text(x+138,q+20,c.tr('Латте','Латте'),27,INK,w-158,bold=True)
            c.text(x+138,q+58,'1 300 ₸',24,INK,w-158)
            c.text(x+20,q+118,c.tr('2. Меню открылось','2. Мәзір ашылды'),24,GREEN,w-40)
        return y+292
    c.panels([0,1],draw)
    c.note(c.tr('CRT-05 → ссылка в меню есть и работает → Passed','CRT-05 → мәзір сілтемесі бар және жұмыс істейді → Passed'),GREEN)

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

def checklist(c):
    x,y,w=24,c.y,c.w-48
    q=screen(c,x,y,w,c.tr('qala coffe · Латте','qala coffe · Латте'))
    c.coffee(x+20,q-8)
    c.text(x+140,q+12,'① '+c.tr('Латте','Латте'),27,INK,w-160,bold=True)
    c.text(x+140,q+53,'② 1 300 ₸',25,INK,w-160)
    c.text(x+20,q+112,'③ '+c.tr('Количество: 1','Саны: 1'),25,INK,w-40)
    c.text(x+20,q+163,'④ ← '+c.tr('В меню','Мәзірге'),25,PURPLE,w-40)
    c.y=y+316
    for i,t in enumerate(c.tr(['Название есть','Цена в тенге','По умолчанию 1','Ссылка открывает меню'],['Атауы бар','Баға теңгемен','Әдепкі саны — 1','Сілтеме мәзірді ашады']),1):
        c.y=c.text(24,c.y,f'{i}. {t} — Passed',24,GREEN,c.w-48)+36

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

def steps_data(c):
    def draw(x,y,w,which):
        q=screen(c,x,y,w,c.tr('1. Выбор напитка','1. Сусын таңдау') if which==0 else c.tr('2. Корзина','2. Себет'))
        c.coffee(x+20,q-8)
        c.text(x+138,q+20,c.tr('Латте','Латте'),27,INK,w-158,bold=True)
        if which==0:
            c.text(x+20,q+112,c.tr('Количество: 2','Саны: 2'),25,INK,w-40)
            c.button(x+20,q+141,210,c.tr('В корзину','Себетке'))
        else:
            c.text(x+138,q+59,'× 2',28,PURPLE,w-158,bold=True)
            c.text(x+20,q+138,c.tr('В корзине два латте','Себетте екі латте'),24,GREEN,w-40)
        return y+292
    c.note(c.tr('До начала: корзина пуста.','Басталар алдында: себет бос.'))
    c.panels([0,1],draw)
    c.note(c.tr('Данные: латте, 2. Шаг: нажать «В корзину».','Деректер: латте, 2. Қадам: «Себетке» басу.'))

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

def boundary(c,height=False):
    start,end,lo,hi=(120,190,119,191) if height else (1,10,0,11)
    c.note(c.tr(f'Правило: от {start} до {end} включительно.',f'Ереже: {start}-ден {end}-ға дейін, шеттері кіреді.'))
    labels=[(str(lo),False),(str(start),True),(str(end),True),(str(hi),False)]
    # Large numbered tiles preserve the number line's reading order on mobile.
    y=c.y;gap=12;w=(c.w-48-gap*3)/4
    c.parts.append(f'<path d="M24 {y+49}H{c.w-24}" stroke="{PURPLE}" stroke-width="4"/>')
    for i,(value,valid) in enumerate(labels):
        x=24+i*(w+gap);c.box(x,y,w,96,'#e5f1e9' if valid else '#fbe9eb',GREEN if valid else RED,r=14)
        c.text(x+12,y+56,value,32 if c.mobile else 36,GREEN if valid else RED,w-24,bold=True)
    c.y=y+134
    for i,t in enumerate(c.tr([f'Меньше {start}: не разрешено',f'{start}–{end}: разрешено',f'Больше {end}: не разрешено'],[f'{start}-ден аз: рұқсат жоқ',f'{start}–{end}: рұқсат бар',f'{end}-дан көп: рұқсат жоқ'])):
        c.y=c.text(24,c.y,t,25,INK,c.w-48)+44
    c.note(c.tr('Цвет — допустимость значения, не Passed или Failed.','Түс — мәнге рұқсат бар-жоғы, Passed не Failed емес.'))

def ambiguous(c):
    def draw(x,y,w,question):
        c.box(x,y,w,210)
        c.text(x+20,y+38,c.tr('Вопрос автору','Авторға сұрақ') if question else c.tr('Учебное требование REV-2','Оқу талабы REV-2'),25,PURPLE,w-40,bold=True)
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

def board(c):
    titles=c.tr(['Новые','В работе','На проверке','Готово'],['Жаңа','Жұмыста','Тексеруде','Дайын'])
    if c.mobile:
        for i,title in enumerate(titles):
            y=c.y;c.box(24,y,c.w-48,110,'#eae4f6' if i==0 else '#fff')
            c.text(42,y+34,title,25,PURPLE,c.w-84,bold=True)
            c.text(42,y+78,'BUG-SRC-001 · New' if i==0 else ['','In Progress','Fixed → Retest','Closed'][i],24,INK,c.w-84)
            c.y=y+124
    else:
        w=(c.w-84)/4;y=c.y
        for i,title in enumerate(titles):
            x=24+i*(w+12);c.box(x,y,w,190,'#eae4f6' if i==0 else '#fff')
            c.text(x+14,y+34,title,22,PURPLE,w-28,bold=True)
            if i==0:c.box(x+8,y+62,w-16,100,'#fff',LINE,r=10)
            c.text(x+14,y+94,'BUG-SRC-001 · New' if i==0 else ['','In Progress','Fixed → Retest','Closed'][i],23,INK,w-28)
        c.y=y+216
    c.note(c.tr('Карточка BUG-SRC-001: «Дюна» не находится в поиске.','BUG-SRC-001 карточкасы: «Дюна» іздеуде табылмайды.'))
    c.note(c.tr('Исполнитель: тестировщик · Severity: Major · статус: New','Орындаушы: тестілеуші · Severity: Major · мәртебе: New'))
    c.note(c.tr('Колонки условные. Fixed → проверка → Closed или Reopened.','Бағандар шартты. Fixed → тексеру → Closed не Reopened.'))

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
        (1, [('<p>', DT_TAG), ('Фантастика · 166 мин', DT_INK), ('</p>', DT_TAG)], ''),
        (1, [('<button ', DT_TAG), ('disabled', DT_ATTR), ('>−</button>', DT_TAG)], 'attr'),
        (0, [('</div>', DT_TAG)], ''),
    ]
    for depth, spans, mark in rows:
        y += lh
        if mark == 'edit': c.parts.append(f'<rect x="{x+1}" y="{y-lh+9}" width="{w-2}" height="{lh}" fill="{DT_SEL}"/>')
        xs, end = mono(c, x+16+depth*26, y, spans, size)
        if mark == 'edit':
            right = xs[2]
            c.parts.append(f'<rect x="{xs[1]-1:.1f}" y="{y-size-2}" width="{right-xs[1]+2:.1f}" height="{size+10}" rx="3" fill="#fff" stroke="{DT_BLUE}" stroke-width="2"/>')
            mono(c, xs[1], y, [('Дюна', DT_INK)], size)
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
        (('key', 'allow pasting'), c.tr('Вставляешь команду через Ctrl+V — Chrome попросит напечатать эти слова. Напечатай и нажми Enter.', 'Команданы Ctrl+V арқылы қойсаң, Chrome осы сөздерді жазуды сұрайды. Жаз да, Enter бас.')),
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
        if local != tab: small(c, tx+12, y+46, '· '+local, DT_GREY, 20)
        bottom = c.text(x+18, y+100, value, 22, INK, w-36)+24
        c.parts[slot] = re.sub(r'height="[^"]+"', f'height="{bottom-y}"', c.parts[slot], count=1)
        return bottom
    c.panels(cards[:2], card); c.panels(cards[2:], card)
    c.note(c.tr('Сегодня работаем в Elements, Console и Network. Остальные вкладки — чтобы знать, где что.', 'Бүгін Elements, Console және Network-те жұмыс істейміз. Қалғандары — не қайда екенін білу үшін.'))


def api_methods(c):
    rows=[('GET','/products',c.tr('Прочитать','Оқу'),c.tr('Получить каталог','Каталогты алу')),
          ('POST','/cart/items',c.tr('Добавить','Қосу'),c.tr('Добавить строку в корзину','Себетке жол қосу')),
          ('PATCH','/products/4',c.tr('Изменить','Өзгерту'),c.tr('Изменить цену латте','Латте бағасын өзгерту')),
          ('DELETE','/cart',c.tr('Удалить','Жою'),c.tr('Очистить корзину','Себетті тазалау'))]
    for method,url,verb,effect in rows:
        y=c.y;w=c.w-48;h=150 if c.mobile else 96
        c.box(24,y,w,h)
        c.box(38,y+14,118,38,'#eae4f6',stroke='none',r=8)
        c.text(48,y+41,method,24,PURPLE,100,bold=True)
        if c.mobile:
            c.text(172,y+42,verb,23,INK,w-166,bold=True)
            c.text(42,y+86,url,24,PURPLE,w-36)
            c.text(42,y+122,effect,22,INK,w-36)
        else:
            c.text(180,y+38,url,25,PURPLE,340,bold=True)
            c.text(180,y+76,effect,24,INK,640)
            c.text(c.w-250,y+38,'→ '+verb,24,INK,220,bold=True)
        c.y=y+h+14
    c.note(c.tr('Метод — действие. Путь — с какими данными работаем.','Әдіс — әрекет. Жол — қай деректермен жұмыс істейміз.'))


def api_body(c):
    def draw(x,y,w,cart):
        q=screen(c,x,y,w,c.tr('Корзина после Send','Send-тен кейінгі себет') if cart else 'POST /cart/items',height=340)
        if cart:
            c.coffee(x+18,q-10)
            c.text(x+132,q+20,c.tr('Капучино','Капучино'),25,INK,w-150,bold=True)
            c.text(x+18,q+112,c.tr('Размер M · 1 штука','M өлшемі · 1 дана'),25,INK,w-36)
            c.text(x+18,q+165,'HTTP 201',28,GREEN,w-36,bold=True)
        else:
            c.text(x+18,q,'Body · JSON',22,MUTED,w-36)
            for i,line in enumerate(['{','  "productId": 3,','  "quantity": 1,','  "size": "M"','}']):
                c.text(x+18,q+42+i*36,line,25,INK,w-36)
        return y+340
    c.panels([False,True],draw)
    c.note(c.tr('productId — номер напитка; quantity — сколько; size — размер.','productId — сусын нөмірі; quantity — саны; size — өлшемі.'))
    c.note(c.tr('Как в образце пары: добавили 1 капучино M.','Сабақ үлгісіндегідей: 1 капучино M қосылды.'),GREEN)


def api_responses(c):
    def draw(x,y,w,missing):
        lines=[('HTTP 404' if missing else 'HTTP 200',RED if missing else GREEN,True)]
        lines+= [(c.tr('Такого напитка нет','Мұндай сусын жоқ'),INK,False),('error.code:',MUTED,False),('PRODUCT_NOT_FOUND',RED,True)] if missing else [('id: 4',INK,False),('name: '+c.tr('Латте','Латте'),INK,False),('price: 1300',INK,True)]
        return api_panel(c,x,y,w,'GET /products/50' if missing else 'GET /products/4',lines)
    c.panels([False,True],draw)
    c.note(c.tr('Читаем и код, и данные. Для отсутствующего товара 404 ожидаем.','Кодты да, деректерді де оқимыз. Жоқ тауар үшін 404 күтеміз.'))


def api_ids(c):
    def draw(x,y,w,line):
        lines=[(c.tr('Фрагмент ответа:','Жауап үзіндісі:'),MUTED,False)]
        lines+= [('"items": [',INK,False),('  { "id": "4-S-0",',PURPLE,True),('    "productId": 4,',INK,False),('    "size": "S" }',INK,False),(']',INK,False)] if line else [('"id": 4',INK,True),(c.tr('Это номер напитка','Бұл — сусын нөмірі'),INK,False),(c.tr('4 → Латте','4 → Латте'),INK,False)]
        return api_panel(c,x,y,w,c.tr('Строка корзины','Себет жолы') if line else c.tr('Товар в каталоге','Каталогтағы тауар'),lines)
    c.panels([False,True],draw)
    c.note('↓ '+c.tr('Копируем id строки целиком из items','items ішінен жол id-сін толығымен көшіреміз'))
    c.note('DELETE /cart/items/4-S-0',GREEN)
    c.note(c.tr('204 → строка удалена. В Bruno: /cart/items/{{lineId}}','204 → жол жойылды. Bruno-да: /cart/items/{{lineId}}'),GREEN)
    c.note(c.tr('Bruno берёт id из ответа сам: Vars → Post Response.','Bruno id-ді жауаптан өзі алады: Vars → Post Response.'))


def api_negative(c,price=False):
    c.note(c.tr('До начала: POST /session/reset → 200.','Басталар алдында: POST /session/reset → 200.'))
    def draw(x,y,w,state):
        if state:
            lines=[('HTTP 200',GREEN,True),('price: 1300',INK,True)] if price else [('HTTP 200',GREEN,True),('items: []',INK,True),('quantity: 0',INK,False),('subtotal: 0',INK,False)]
            title='GET /products/4' if price else 'GET /cart'
        else:
            title='PATCH /products/4' if price else 'POST /cart/items'
            lines=[('price: 100001' if price else 'quantity: 0',RED,True)]
            if not price:lines.append(('productId: 4 · size: M',INK,False))
            lines += [('HTTP 400',RED,True),('error.code:',MUTED,False),('INVALID_PRICE' if price else 'INVALID_QUANTITY',RED,True)]
        return api_panel(c,x,y,w,title,lines)
    c.panels([False,True],draw)
    c.note(c.tr('Ожидали отказ. Цена осталась 1300 → Passed.','Бас тартуды күттік. Баға 1300 қалды → Passed.') if price else c.tr('Ожидали отказ. Корзина осталась пустой → Passed.','Бас тартуды күттік. Себет бос қалды → Passed.'),GREEN)
    c.note(c.tr('400 относится к неверному запросу; проверка состояния вернула 200.','400 — қате сұраудың коды; күйді тексеру 200 қайтарды.'))


# Pair 14: a Playwright test on the student's PC; the failed run uses the cinema from the sample.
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


# Each caption anchors a picture to the actual lesson sentence or filled sample.
SPECS = {
1:[('cart-menu',cart_menu,('Проверка ссылки из пустой корзины','Бос себеттегі сілтемені тексеру'),('К образцу CRT-05: нажали «В меню» и записали, что открылось.','CRT-05 мысалы: «Мәзірге» басып, не ашылғанын жаздық.')),
   ('results',results,('Сравниваем ожидание и факт','Күту мен нақты нәтижені салыстырамыз'),('Две учебные ситуации со ссылкой «В меню»: выполнено правило — Passed, открылась другая страница — Failed.','«Мәзірге» сілтемесі бар екі оқу жағдайы: ереже орындалды — Passed, басқа бет ашылды — Failed.'))],
2:[('checklist',checklist,('Четыре пункта на одном экране','Бір экрандағы төрт тармақ'),('Числа на странице латте соответствуют четырём пунктам заполненного чек-листа.','Латте бетіндегі сандар толтырылған чек-листтің төрт тармағына сәйкес.')),
   ('check-vs-case',check_vs_case,('Чек-лист и тест-кейс: одна проверка','Чек-лист пен тест-кейс: бір тексеру'),('Слева — что проверить и итог; справа — ещё и действия для повторения.','Сол жақта — не тексеру және нәтиже; оң жақта — қайталау әрекеттері де бар.'))],
3:[('steps-data',steps_data,('Предусловие, действие, данные','Алғышарт, әрекет, деректер'),('Корзина пуста до начала. Латте и 2 — данные; нажатие кнопки — шаг.','Басталар алдында себет бос. Латте мен 2 — деректер; батырманы басу — қадам.')),
   ('repeatable',repeatable,('Коллега сможет повторить?','Әріптес қайталай ала ма?'),('Уточнение напитка, количества и кнопки делает действие воспроизводимым.','Сусын, саны және батырманы нақтылау әрекетті қайталауға көмектеседі.'))],
4:[('cinema',cinema,('Баг из образца: поиск «Дюна»','Мысалдағы баг: «Дюна» іздеуі'),('Вымышленный кинотеатр из баг-репорта: одинаковый поиск даёт разные результаты из-за регистра.','Баг-репорттағы ойдан шығарылған кинотеатр: бір іздеу регистрге байланысты әртүрлі нәтиже береді.')),
   ('severity',severity,('Влияние и срочность — разные вещи','Әсері мен шұғылдығы — бөлек ұғымдар'),('Опечатка перед рекламой: небольшое влияние может сочетаться с высокой срочностью. Оценки примерные.','Жарнама алдындағы әріп қатесі: аз әсер мен жоғары шұғылдық бірге болуы мүмкін. Бағалар шартты.')),
   ('context',context,('Одинаковая ошибка — разное влияние','Бір қате — әртүрлі әсер'),('Продукт, обходной путь, число затронутых людей и сроки меняют оценку. Шкалу и ответственных уточняем в команде.','Өнім, айналып өту жолы, зардап шеккендер саны мен мерзім бағаға әсер етеді. Шкала мен жауаптыларды командадан нақтылаймыз.'))],
5:[('form',form,('Пустое обязательное поле','Бос міндетті өріс'),('Учебные формы: в негативной проверке пустое только имя, остальные обязательные поля заполнены.','Оқу формалары: негативтік тексеруде тек аты бос, қалған міндетті өрістер толтырылған.')),
   ('negative',negative,('Почему правильный отказ — Passed','Дұрыс бас тарту неге Passed'),('Это ожидаемое поведение по ORD-01, а не найденный баг кофейни. Сравниваем оба результата.','Бұл — кофеханада табылған баг емес, ORD-01 бойынша күтілетін әрекет. Екі нәтижені салыстырамыз.'))],
6:[('quantity',lambda c: boundary(c),('Количество: 0, 1, 10, 11','Саны: 0, 1, 10, 11'),('Для PRD-02 оба края 1 и 10 разрешены. Проверяем также соседние значения снаружи.','PRD-02 бойынша 1 мен 10 шеттеріне рұқсат бар. Сыртындағы көрші мәндерді де тексереміз.')),
   ('height',lambda c: boundary(c,True),('Тот же принцип на аттракционе','Аттракциондағы сол қағида'),('К заполненному образцу: рост 120–190 см включительно, поэтому берём 119, 120, 190 и 191.','Толтырылған мысалға: бойы 120–190 см, шеттері кіреді, сондықтан 119, 120, 190 және 191 аламыз.'))],
7:[('ambiguous',ambiguous,('Как уточнить слово «быстро»','«Жылдам» сөзін қалай нақтылау керек'),('Берём REV-2 из заполненного образца. Вместо догадки задаём автору проверяемый вопрос.','Толтырылған мысалдағы REV-2 аламыз. Жорамалдаудың орнына авторға тексерілетін сұрақ қоямыз.')),
   ('uiux',uiux,('UI и UX на одной корзине','Бір себеттегі UI және UX'),('UI описывает видимые элементы. UX — насколько понятен следующий шаг гостю.','UI көрінетін элементтерді сипаттайды. UX — қонаққа келесі қадамның түсініктілігі.'))],
8:[('board',board,('Как выглядит доска трекера','Трекер тақтасы қалай көрінеді'),('Карточка учебного бага из пары 4. Названия колонок и распределение статусов команда выбирает сама.','4-сабақтағы оқу багының карточкасы. Баған атаулары мен мәртебелердің орналасуын команда өзі таңдайды.'))],
9:[('devtools-open',devtools_open,('Как открыть DevTools и что где','DevTools-ты қалай ашу және не қайда'),('F12 открывает DevTools. Слева — выбор элемента и режим телефона, дальше — вкладки, справа — ошибки и настройки. Иконки — как в Chrome.','F12 DevTools-ты ашады. Сол жақта — элементті таңдау мен телефон режимі, әрі қарай — қойындылар, оң жақта — қателер мен баптаулар. Белгішелер — Chrome-дағыдай.')),
   ('devtools-elements',devtools_elements,('Elements: код страницы','Elements: беттің коды'),('Учебный кинотеатр: стрелкой выбираем название, правим текст и убираем disabled. После F5 всё вернётся.','Оқу кинотеатры: көрсеткімен атауды таңдаймыз, мәтінді түзетіп, disabled-ті алып тастаймыз. F5-тен кейін бәрі қайтады.')),
   ('devtools-console',devtools_console,('Console: ошибки и команды','Console: қателер мен командалар'),('Красная строка — ошибка с файлом и номером строки. Внизу печатаем команду, Enter — ответ ниже.','Қызыл жол — файл мен жол нөмірі бар қате. Төменде команда жазамыз, Enter — жауап астында.')),
   ('devtools-network',devtools_network,('Network: запрос и ответ сервера','Network: сұрау және сервер жауабы'),('Фильтр по адресу, F5, клик по запросу: Headers — метод, адрес и код; Preview — что прислал сервер.','Мекенжай бойынша сүзгі, F5, сұрауды бас: Headers — әдіс, мекенжай және код; Preview — сервер не жіберді.')),
   ('devtools-more',devtools_more,('Другие вкладки: Sources, Application, Security','Басқа қойындылар: Sources, Application, Security'),('Sources — файлы кода, Application — что сайт хранит в браузере, Security — защищено ли соединение, Lighthouse — отчёт о качестве.','Sources — код файлдары, Application — сайт браузерде не сақтайды, Security — байланыс қорғалған ба, Lighthouse — сапа есебі.')),
   ('api-flow',api_flow,('Как браузер получает меню через API','Браузер API арқылы мәзірді қалай алады'),('Браузер просит каталог, сервер возвращает ответ. API — интерфейс и правила такого обмена; схема упрощена.','Браузер каталогты сұрайды, сервер жауап береді. API — осы алмасудың интерфейсі мен ережелері; сызба жеңілдетілген.'))],
10:[('api-methods',api_methods,('Метод говорит, что сделать','Әдіс не істеу керегін айтады'),('GET читает, POST добавляет, PATCH изменяет часть, DELETE удаляет. На этой паре выполняем GET, POST и DELETE.','GET оқиды, POST қосады, PATCH бөлігін өзгертеді, DELETE жояды. Осы сабақта GET, POST және DELETE орындаймыз.')),
    ('api-body',api_body,('Body: какой напиток и сколько','Body: қай сусын және қанша'),('Из заполненного образца: productId 3 — капучино, quantity 1, size M. После POST корзина меняется на сайте.','Толтырылған үлгіден: productId 3 — капучино, quantity 1, size M. POST-тен кейін сайттағы себет өзгереді.'))],
11:[('api-methods',api_methods,('Метод говорит, что сделать','Әдіс не істеу керегін айтады'),('GET читает, POST добавляет, PATCH меняет часть, DELETE удаляет. На этой паре — все четыре: корзина, своя строка, новое количество, удаление.','GET оқиды, POST қосады, PATCH бөлігін өзгертеді, DELETE жояды. Осы сабақта — төртеуі де: себет, өз жолың, жаңа сан, жою.'))],
12:[('api-ids',api_ids,('Номер напитка и id строки — разные','Сусын нөмірі мен жол id-сі — бөлек'),('productId 4 — напиток, id 4-S-0 — строка корзины. В Bruno id строки сохраняем из ответа POST в {{lineId}} и берём его в PATCH и DELETE.','productId 4 — сусын, id 4-S-0 — себет жолы. Bruno-да жол id-ін POST жауабынан {{lineId}} ішіне сақтап, PATCH пен DELETE-те қолданамыз.'))],
13:[('api-negative-quantity',lambda c: api_negative(c),('Неверное количество: отказ и пустая корзина','Қате сан: бас тарту және бос себет'),('Проверяем два ответа: POST с quantity 0 → 400 INVALID_QUANTITY; затем GET /cart → 200 и пустой items. Это ожидаемое поведение.','Екі жауапты тексереміз: quantity 0 бар POST → 400 INVALID_QUANTITY; кейін GET /cart → 200 және бос items. Бұл — күтілетін әрекет.')),
    ('api-negative-price',lambda c: api_negative(c,True),('Образец: неверная цена не сохранилась','Үлгі: қате баға сақталмады'),('PATCH с price 100001 → 400 INVALID_PRICE. Отдельный GET /products/4 → 200, цена осталась 1300, как в образце пары.','price 100001 бар PATCH → 400 INVALID_PRICE. Бөлек GET /products/4 → 200, баға сабақ үлгісіндегідей 1300 қалды.'))],
14:[('playwright-run', run_passed, ('Автотест: действие и проверка', 'Автотест: әрекет және тексеру'),
     ('Проверочный тест проекта: page.goto открывает меню, expect проверяет заголовок. Совпало — в терминале 1 passed.',
      'Жобаның тексеру тесті: page.goto мәзірді ашады, expect тақырыпты тексереді. Сәйкес келді — терминалда 1 passed.')),
    ('playwright-failed', run_failed, ('Тест упал: что ждал и что получил', 'Тест құлады: не күтті және не алды'),
     ('Учебный кинотеатр из образца: тест ждал 2 выбранных места, получил 1. Кто ошибся, решает правило CIN-04, а не сам тест.',
      'Үлгідегі оқу кинотеатры: тест 2 таңдалған орын күтті, 1 алды. Кім қателескенін тест емес, CIN-04 ережесі шешеді.'))]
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
            manifest[f'qa-{n}'][lang].append({'src':images[0]+'?v=2','mobile':images[1]+'?v=2','title':titles[i],'alt':titles[i]+'. '+captions[i],'caption':captions[i],'referenceCodes':refs})

# Preserve the independent exercise mockup and the existing lifecycle reference.
for n,stem,title,caption in [
    (7,'lesson-mockup-cart',('Макет для самостоятельной проверки','Өз бетінше тексеруге арналған макет'),('Сравни с CRT-05. Расхождение здесь специально не отмечено: это твоя задача.','CRT-05-пен салыстыр. Айырмашылық белгіленбеген: оны табу — сенің тапсырмаң.')),
    (8,'lesson-bug-lifecycle',('Путь бага по статусам','Багтың мәртебелер бойынша жолы'),('После Fixed тестировщик проверяет исправление: Closed или Reopened. Набор статусов зависит от команды.','Fixed-тен кейін тестілеуші түзетуді тексереді: Closed не Reopened. Мәртебелер жиыны командаға байланысты.'))]:
    for i,lang in enumerate(['ru','kz']):
        slide={'src':f'img/{stem}-{lang}.svg','title':title[i],'alt':title[i]+'. '+caption[i],'caption':caption[i]}
        if n==7:manifest[f'qa-{n}'][lang].insert(0,slide)
        else:manifest[f'qa-{n}'][lang].append(slide)

(ROOT/'js/learn/illustration-data.js').write_text('/* Original teaching images, CC0; devtools-* slides use Chrome DevTools icons, BSD-3-Clause (scripts/devtools-icons/LICENSE). Generated by scripts/build-lesson-illustrations.py. */\nwindow.LEARN_ILLUSTRATIONS = '+json.dumps(manifest,ensure_ascii=False,indent=2)+';\n',encoding='utf8')
print(f'Built {sum(len(v["ru"]) for v in manifest.values())} bilingual slides for pairs 1–14; responsive originals are CC0.')
