// Todo lo que se dice suelto en el juego: órdenes de Odiseo, gritos de sus hombres y frases de los troyanos.
// tools/voces.py graba estas frases y las de los diálogos; si se cambia un texto hay que volver a grabarlo.
export const ODISEO = {
  llama: ['¡Itacenses!', '¡Escuchad!', '¡Atentos!'],
  lugar: ['¡Atacad ahí!', '¡Allí! ¡Tomad ese sitio!', '¡A ese punto, aprisa!', '¡Plantaos allí!'],
  blanco: ['¡Atacad a ese!', '¡A por él!', '¡Todos a por él!', '¡Derribadlo!'],
  alto: ['¡Arqueros, a lo alto!', '¡Disparad ahí arriba!', '¡Flechas a ese tejado!'],
  alto3: ['¡Arqueros, a la muralla!', '¡Disparad ahí arriba!', '¡Flechas a esa torre!'],
  empuja: ['¡A la barricada! ¡Empujad!', '¡Echadla abajo!'],
  carro: ['¡Al auriga! ¡Tirad al auriga!', '¡Parad ese carro!'],
  carreta: ['¡Ese carro, al hueco!', '¡Cerrad el paso! ¡Empujad!'],
  ariete: ['¡Al ariete! ¡Empujad!', '¡Los hombros a la viga!'], nave: ['¡A la nave! ¡Todos a una!', '¡Al agua con ella!'],
  vuelve: ['¡Conmigo!', '¡A mí, itacenses!', '¡Volved a mi lado!', '¡Cerrad filas!'],
};
export const GRIEGOS = {
  lugar: ['¡Allá vamos!', '¡Vamos, aprisa!', '¡A ese lado!'], blanco: ['¡Es nuestro!', '¡A por ese!', '¡Todos juntos!'], arqueros: ['¡Tensad! ¡Soltad!', '¡A los del tejado!', '¡Que no asomen!'], vuelve: ['¡Contigo, Odiseo!', '¡Al lado del rey!', '¡Ya vamos!'],
  baja: ['¡Ha caído uno de los nuestros!', '¡Cerrad el hueco!'], cubre: ['¡Escudos!', '¡Flechas! ¡Cubríos!'], empuja: ['¡Empujad!', '¡Ya se mueve!', '¡Una más!'], mal: ['¡Estoy tocado! ¡Dadme un respiro!', '¡Me han dado! ¡Cubridme!'],
  carro: ['¡Un carro! ¡Apartaos!', '¡Viene hacia aquí! ¡Al suelo!'],
  mata: ['¡Uno menos!', '¡Ese ya no se levanta!', '¡Por Ítaca!'], bien: ['¡Buen golpe, Odiseo!', '¡Así se hace!', '¡Seguid al rey!'], rey: ['¡Cubrid a Odiseo!', '¡Han herido al rey!'], gana: ['¡Victoria!', '¡Corren! ¡Miradlos correr!'],
};
export const TROYANOS = {
  sospecha: ['¿Quién anda ahí?', '¿Has oído eso?', 'Juraría que algo se ha movido.', '¿Qué ha sido eso?'], investiga: ['Voy a echar un vistazo.', 'Sal a la luz.', 'Aquí hay alguien.', 'Quédate ahí. Voy a mirar.'],
  combate: ['¡Griegos! ¡Griegos en la ciudad!', '¡A las armas!', '¡Un griego, aquí!', '¡Alarma! ¡Venid todos!'], vuelve: ['Será el viento.', 'Nada. Las ratas del banquete.', 'Demasiado vino.', 'Aquí no hay nadie.'],
  cuerpo: ['¡Por Apolo, está muerto!', '¡Nos atacan! ¡Hay un muerto!', '¡Aquí hay sangre!', '¡Han matado a uno!'], busca: ['¿Dónde se ha metido?', 'No puede andar lejos.', 'Mirad en las sombras.', '¡Sal, cobarde!'], silbido: ['¿Quién silba a estas horas?', '¿Eres tú, Glauco?', '¿Y ese silbido?', '¿Quién llama?'],
  ronda: ['Diez años, y se marchan de noche, como ladrones.', 'Mañana duermo hasta mediodía.', 'Guardadme algo de vino.', 'Ese caballo me da mala espina.', 'Ni un barco en la playa. Todavía no me lo creo.', 'Mi mujer no me va a reconocer.', 'Qué frío hace esta noche.', 'Se acabó la guerra. Por fin.'],
  batalla: ['¡Por Troya!', '¡Por Príamo!', '¡Aguantad la línea!', '¡Que no pasen!', '¡Atrás, griegos!', '¡Matadlos a todos!', '¡Defended la calle!', '¡A ellos!'],
  baja: ['¡Han matado a Glauco!', '¡No retrocedáis!', '¡Nos están barriendo!', '¡Venganza!'], reta: ['¡Ven aquí, Odiseo!', '¡Ese es Odiseo! ¡Matadlo!', '¡Tu cabeza es mía!', '¡No saldrás de Troya!'],
};
export const CICONES = {
  batalla: ['¡Por Ísmaro!', '¡Al mar con ellos!', '¡Ladrones de ganado!', '¡Que no vuelvan a sus naves!', '¡Aguantad!', '¡A ellos, cícones!', '¡Esta tierra no es vuestra!'],
  baja: ['¡Han matado a Midas!', '¡No retrocedáis!', '¡Venganza!', '¡Cerrad el paso!'], reta: ['¡Tú! ¡El que manda!', '¡Ese es Odiseo!', '¡Troya nos avisó de ti!', '¡Devuelve lo que has robado!'],
};
// Tras la máscara nadie habla. Los compañeros hechizados sí, y duele más que un golpe
export const MUDOS = {};
export const SIERVOS = {
  ronda: ['El amo cuenta las ovejas… y también nos cuenta a nosotros.', 'Huele a mar. Y a hombre.', 'Que nadie toque el queso.', 'Si falta un cordero, falta uno de nosotros.'], sospecha: ['¿Quién anda en el redil?', 'Los perros han olido algo.', '¿Has oído eso?'], investiga: ['Voy a mirar.', 'Sal, pulguita.', 'Aquí hay alguien.'],
  combate: ['¡Hombres en el redil!', '¡Carne para el amo!', '¡Soltad a los perros!'], vuelve: ['Sería un cordero.', 'Nada. El viento en la quebrada.'], cuerpo: ['¡Han matado a uno de los nuestros!', '¡Aquí hay sangre!'], busca: ['Está cerca. Lo huelo.', '¿Dónde te metes, pulga?'], silbido: ['¿Quién silba? El amo está arriba…', '¿Y ese silbido?'],
  batalla: ['¡Al amo le gustan vivos!', '¡A la olla con ellos!', '¡Cerrad la quebrada!', '¡No saldréis de aquí!', '¡Por el pastor!'], baja: ['¡El amo nos comerá a nosotros!', '¡No los dejéis pasar!'], reta: ['¡Tú, el del manto! ¡A la olla!', '¡Ese es el que manda!'],
};
export const EOLIDAS = {
  batalla: ['¡A tres toques, rey de Ítaca!', '¡Mi padre os mira!', '¡Buen brazo!', '¡Cuidado con el borde!', '¡En guardia!'], baja: ['¡Tres! ¡Limpio!', '¡Le ha ganado!'], reta: ['¡Ven, Odiseo!', '¡Enséñanos cómo se peleaba en Troya!'],
};
export const PIRATAS = {
  batalla: ['¡El saco! ¡Coged el saco!', '¡Al agua con ellos!', '¡Van cargados de oro!', '¡Cortadles el paso!', '¡A bordo, a bordo!'], baja: ['¡Han matado a uno!', '¡No los soltéis!'], reta: ['¡Tú, el de la capa! ¿Qué llevas ahí?', '¡Ese es el que manda!'],
};
// Las sombras no hablan: solo la que ha bebido
export const SOMBRAS = {
  batalla: ['¡Caliente! ¡Está caliente!', '¡Más! ¡Dame más!', '¡Tengo manos! ¡Tengo manos!', '¡Aparta! ¡Esa sangre es mía!', '¿Cuánto llevo muerto?'], baja: ['No… otra vez no…'], reta: ['¡Tú aún respiras! ¡Dámelo!', '¡Hueles a sol!'],
};
export const CIMERIOS = {
  batalla: ['¡Apagad eso!', '¡El fuego! ¡Quitádselo!', '¡El carnero! ¡Traed el carnero!', '¡A oscuras no ven!', '¡Vienen de donde quema!'], baja: ['¡Nos ha quemado los ojos!', '¡No miréis la luz!'], reta: ['¡Tú, el del fuego!', '¡Tráelo a la niebla!'],
};
export const HECHIZADOS = {
  batalla: ['¿Ítaca? No conozco ese nombre.', '¡No me quitéis la flor!', '¿Quién eres tú?', 'Aquí no duele nada.', '¡Dejadme en paz!', 'Prueba una. Solo una.'],
  reta: ['¿Por qué me llamas así?', 'Yo no tengo rey.', '¡No quiero remar más!'], baja: ['Qué ruido hacéis.', 'Todo da igual.'],
};
// Los que mandan tienen las suyas; lo que no esté aquí no lo dicen
export const JEFES = {
  'Capitán': { combate: ['¡Un griego! ¡Traedme su cabeza!', '¡A mí la guardia!'], sospecha: ['¿Quién va?'], investiga: ['Yo mismo iré a mirar.'], vuelve: ['Nada. Seguid vigilando.'], busca: ['¡Encontradlo!'], cuerpo: ['¡Tenemos un muerto! ¡Buscad!'], silbido: ['¿Quién silba?'] },
  'Eufemo': { batalla: ['¡Por Ísmaro!', '¡Ven, saqueador!', '¡Luché en Troya contra los tuyos!'], reta: ['¡Paga lo que has quemado!', '¡Levanta ese escudo, ladrón!'] },
  'Deífobo': { batalla: ['¡Por Príamo!', '¡Troya no cae esta noche!', '¡Ven, mentiroso!', '¡Mi padre te espera entre los muertos!'], reta: ['¡Ven, mentiroso!', '¡Levanta ese escudo, Odiseo!'] },
};
