# せりふの 一覧。 名前: (だれ, せりふ, はやさ)。ここを かえて gen.py を うごかすと 声が かわる
METAN, ZUNDA = 2, 3
L = {}
NAMES = dict(nou='のう', shokudou='しょくどう', kikan='きかん', hai='はい', shinzou='心臓', jinzou='腎臓', juuni='十二指腸', suizou='すい臓', hizou='ひ臓', daichou='大腸', i='い', boukou='ぼうこう', shouchou='小腸', tannou='たんのう', kanzou='肝臓',
  atama='ずがいこつ', ago='したあごの骨', sebone='背骨', rokkotsu='ろっこつ', kotsuban='こつばん', sakotsu='さこつ', kenkou='けんこうこつ', jouwan='じょうわんこつ', zenwan='ぜんわんの骨', te='手の骨', momo='大腿骨', hiza='ひざのお皿', sune='すねの骨', ashi='足の骨')
for k, v in NAMES.items(): L['p_' + k] = (METAN, v + '！', 1.1)
L['start'] = (ZUNDA, 'スタート！', 1.2)
L['yabai'] = (ZUNDA, 'やばいレベル、スタート！', 1.15)
L['ng'] = (ZUNDA, 'ブッブー！', 1.05)
L['comp'] = (ZUNDA, 'コンプリートー！', 1.05)
L['seal'] = (ZUNDA, 'ステッカー、ゲット！', 1.15)
L['min1'] = (ZUNDA, 'あと一分！', 1.2)
L['up'] = (ZUNDA, '時間切れ！もう一回！', 1.15)
L['all'] = (ZUNDA, 'ぜんぶクリア！人体マスター！', 1.1)
