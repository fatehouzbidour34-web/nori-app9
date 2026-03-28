/**
 * NŌRI — Application Nutrition & Bien-être
 * React Native / iOS
 * 
 * npm install: @react-navigation/native @react-navigation/bottom-tabs
 *              react-native-screens react-native-safe-area-context
 *              @react-native-async-storage/async-storage
 */

import React, { useState, useEffect, useCallback } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  TextInput, Modal, SafeAreaView, StatusBar,
  Dimensions, Animated, Alert, KeyboardAvoidingView, Platform,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

// ─── THEME ────────────────────────────────────────────────────────────────────
const C = {
  green: '#7AAB8C',
  greenLight: '#EBF4EE',
  greenDark: '#3D7A57',
  peach: '#F2C4A8',
  bg: '#FAF8F5',
  card: '#FFFFFF',
  beige: '#F0EDE7',
  text: '#2E2E2A',
  muted: '#8B897F',
  border: '#E8E5DF',
};

const W = Dimensions.get('window').width;

// ─── DATA ─────────────────────────────────────────────────────────────────────
const FOODS = [
  { n: 'Œuf entier', k: 70, p: 6, g: 0, l: 5 },
  { n: 'Blanc de poulet (100g)', k: 165, p: 31, g: 0, l: 4 },
  { n: 'Saumon (100g)', k: 208, p: 20, g: 0, l: 13 },
  { n: 'Lentilles cuites (150g)', k: 174, p: 13, g: 28, l: 1 },
  { n: 'Yaourt grec (170g)', k: 100, p: 17, g: 6, l: 1 },
  { n: 'Avoine (50g)', k: 190, p: 7, g: 32, l: 3 },
  { n: 'Banane', k: 89, p: 1, g: 23, l: 0 },
  { n: 'Pomme', k: 52, p: 0, g: 14, l: 0 },
  { n: 'Avocat demi', k: 160, p: 2, g: 9, l: 15 },
  { n: 'Riz complet cuit (150g)', k: 165, p: 4, g: 35, l: 1 },
  { n: 'Patate douce (150g)', k: 130, p: 3, g: 30, l: 0 },
  { n: 'Noix (30g)', k: 196, p: 5, g: 4, l: 20 },
  { n: 'Pain complet (1 tranche)', k: 80, p: 4, g: 15, l: 1 },
  { n: 'Amandes (30g)', k: 173, p: 6, g: 6, l: 15 },
  { n: 'Épinards (100g)', k: 23, p: 3, g: 4, l: 0 },
  { n: 'Brocoli (150g)', k: 51, p: 4, g: 10, l: 0 },
  { n: 'Pâtes complètes cuites (150g)', k: 197, p: 8, g: 39, l: 1 },
  { n: 'Quinoa cuit (150g)', k: 222, p: 8, g: 39, l: 4 },
  { n: 'Tofu (100g)', k: 144, p: 17, g: 3, l: 9 },
  { n: 'Sardines (100g)', k: 208, p: 25, g: 0, l: 12 },
];

const RECIPES = [
  { name: 'Pâtes courgette ricotta', emoji: '🍝', time: 18, kcal: 480, tags: ['leger', 'diner'] },
  { name: 'Bowl poulet avocat', emoji: '🥗', time: 15, kcal: 520, tags: ['proteine', 'lunch'] },
  { name: 'Omelette aux épinards', emoji: '🍳', time: 8, kcal: 280, tags: ['rapide', 'proteine'] },
  { name: 'Porridge myrtilles', emoji: '🫐', time: 5, kcal: 320, tags: ['rapide', 'leger'] },
  { name: 'Lentilles curry', emoji: '🍛', time: 25, kcal: 390, tags: ['proteine', 'diner'] },
  { name: 'Salade niçoise', emoji: '🥗', time: 12, kcal: 350, tags: ['leger', 'lunch'] },
  { name: 'Smoothie banane amande', emoji: '🥤', time: 3, kcal: 290, tags: ['rapide', 'leger'] },
  { name: 'Quinoa légumes rôtis', emoji: '🌾', time: 30, kcal: 420, tags: ['leger', 'diner'] },
];

const TIPS = [
  'Ajouter une poignée de feuilles vertes à ton repas du midi — zéro effort, max de vitamines.',
  "Boire un verre d'eau avant chaque repas réduit naturellement les portions.",
  'Une source de protéines à chaque repas = moins de fringales.',
  "L'assiette colorée : chaque couleur = des nutriments différents.",
  'Le riz complet au lieu du blanc : même goût, 3x plus de fibres.',
  'Les bonnes graisses aident à absorber tes vitamines.',
  'Un carré de chocolat noir après le dîner, autorisé et bénéfique.',
];

const DAYS = ['Dim', 'Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam'];

// ─── COMPONENTS ───────────────────────────────────────────────────────────────

const Card = ({ children, style }: any) => (
  <View style={[styles.card, style]}>{children}</View>
);

const CardBeige = ({ children, style }: any) => (
  <View style={[styles.cardBeige, style]}>{children}</View>
);

const Label = ({ text }: { text: string }) => (
  <Text style={styles.label}>{text}</Text>
);

const RingProgress = ({ value, max, color, size = 96 }: any) => {
  const r = (size - 10) / 2;
  const circ = 2 * Math.PI * r;
  const pct = Math.min(value / max, 1);
  const offset = circ - circ * pct;

  return (
    <View style={{ width: size, height: size, position: 'relative', alignItems: 'center', justifyContent: 'center' }}>
      <View style={{ position: 'absolute', width: size, height: size, borderRadius: size / 2, borderWidth: 9, borderColor: C.beige }} />
      <View style={{
        position: 'absolute', width: size, height: size, borderRadius: size / 2,
        borderWidth: 9, borderColor: 'transparent',
        borderTopColor: color,
        transform: [{ rotate: `${-90 + (360 * pct)}deg` }],
      }} />
    </View>
  );
};

const MacroChip = ({ value, label }: any) => (
  <View style={styles.macroChip}>
    <Text style={styles.macroVal}>{value}</Text>
    <Text style={styles.macroLabel}>{label}</Text>
  </View>
);

// ─── SCREENS ──────────────────────────────────────────────────────────────────

function HomeScreen({ state, dispatch, openLog }: any) {
  const totalCal = state.meals.reduce((s: number, m: any) => s + m.k, 0);
  const totalP = state.meals.reduce((s: number, m: any) => s + m.p, 0);
  const totalG = state.meals.reduce((s: number, m: any) => s + m.g, 0);
  const totalL = state.meals.reduce((s: number, m: any) => s + m.l, 0);
  const h = new Date().getHours();
  const greet = h < 12 ? 'Bonjour' : h < 17 ? 'Bon après-midi' : 'Bonsoir';
  const tip = TIPS[new Date().getDay() % TIPS.length];
  const rem = Math.max(8000 - state.steps, 0);

  return (
    <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false}>
      <View style={styles.topbar}>
        <View>
          <Text style={styles.greeting}>{greet}, {state.name} 🌿</Text>
          <Text style={styles.greetingSub}>{DAYS[new Date().getDay()]} {new Date().getDate()}</Text>
        </View>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{state.name.charAt(0).toUpperCase()}</Text>
        </View>
      </View>

      {/* Rings */}
      <Card>
        <Label text="Aujourd'hui" />
        <View style={styles.ringsRow}>
          <View style={styles.ringBlock}>
            <View style={{ position: 'relative' }}>
              <RingProgress value={totalCal} max={1800} color={C.green} />
              <View style={styles.ringCenter}>
                <Text style={styles.ringVal}>{totalCal}</Text>
                <Text style={styles.ringUnit}>kcal</Text>
              </View>
            </View>
            <Text style={styles.ringName}>Calories</Text>
            <Text style={styles.ringGoal}>sur 1800 kcal</Text>
          </View>
          <View style={styles.ringDivider} />
          <View style={styles.ringBlock}>
            <View style={{ position: 'relative' }}>
              <RingProgress value={state.steps} max={8000} color={C.peach} />
              <View style={styles.ringCenter}>
                <Text style={styles.ringVal}>{(state.steps).toLocaleString('fr')}</Text>
                <Text style={styles.ringUnit}>pas</Text>
              </View>
            </View>
            <Text style={styles.ringName}>Pas</Text>
            <Text style={styles.ringGoal}>obj. 8 000</Text>
          </View>
        </View>
        <View style={styles.macroRow}>
          <MacroChip value={`${totalP}g`} label="Protéines" />
          <MacroChip value={`${totalG}g`} label="Glucides" />
          <MacroChip value={`${totalL}g`} label="Lipides" />
        </View>
      </Card>

      {/* Meals */}
      <Card>
        <View style={styles.secHeader}>
          <Label text="Repas du jour" />
        </View>
        {state.meals.length === 0 && (
          <Text style={styles.emptyText}>Aucun repas ajouté pour l'instant.</Text>
        )}
        {state.meals.map((m: any, i: number) => (
          <View key={i} style={styles.mealRow}>
            <View style={[styles.mealIcon, { backgroundColor: '#EEF6EE' }]}>
              <Text style={{ fontSize: 20 }}>🥗</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.mealName}>{m.n}</Text>
              <Text style={styles.mealTime}>Repas · ajouté</Text>
            </View>
            <Text style={styles.mealKcal}>{m.k} kcal</Text>
          </View>
        ))}
        <TouchableOpacity style={styles.addBtn} onPress={openLog}>
          <View style={styles.addIcon}><Text style={{ color: '#fff', fontSize: 18 }}>+</Text></View>
          <Text style={styles.addBtnText}>Ajouter un repas</Text>
        </TouchableOpacity>
      </Card>

      {/* Hydration */}
      <CardBeige>
        <View style={styles.secHeader}>
          <Label text="Hydratation" />
          <Text style={styles.muted}>{state.water}/8 verres</Text>
        </View>
        <View style={styles.waterGrid}>
          {Array.from({ length: 8 }, (_, i) => (
            <TouchableOpacity
              key={i}
              style={[styles.waterDot, i < state.water && styles.waterDotFilled]}
              onPress={() => dispatch({ type: 'SET_WATER', water: i < state.water ? i : i + 1 })}
            >
              {i < state.water && <Text style={{ fontSize: 14 }}>💧</Text>}
            </TouchableOpacity>
          ))}
        </View>
      </CardBeige>

      {/* Tip */}
      <View style={styles.tipCard}>
        <Text style={{ fontSize: 22 }}>🌿</Text>
        <View style={{ flex: 1, marginLeft: 12 }}>
          <Text style={styles.tipLabel}>Conseil du jour</Text>
          <Text style={styles.tipText}>{tip}</Text>
        </View>
      </View>

      {/* Steps */}
      <Card style={{ marginBottom: 32 }}>
        <Label text="Activité" />
        <Text style={styles.stepsBig}>{state.steps.toLocaleString('fr')} pas</Text>
        <View style={styles.stepsBarBg}>
          <View style={[styles.stepsBarFill, { width: `${Math.min(state.steps / 8000, 1) * 100}%` }]} />
        </View>
        <Text style={styles.stepsMsg}>
          {rem === 0 ? '🎉 Objectif atteint !' : `Encore ${rem.toLocaleString('fr')} pas — une promenade de ${Math.round(rem / 100)} min !`}
        </Text>
      </Card>
    </ScrollView>
  );
}

function NutritionScreen({ state, openLog }: any) {
  const [activeTab, setActiveTab] = useState('p');
  const totalCal = state.meals.reduce((s: number, m: any) => s + m.k, 0);
  const totalP = state.meals.reduce((s: number, m: any) => s + m.p, 0);
  const totalG = state.meals.reduce((s: number, m: any) => s + m.g, 0);
  const totalL = state.meals.reduce((s: number, m: any) => s + m.l, 0);

  const macroInfo: Record<string, any> = {
    p: { label: 'Protéines 💪', color: '#3D7A57', bg: '#EBF4EE', desc: 'Les briques de construction. Réparent tes muscles, rassasient longtemps.', foods: ['🥚 Œufs', '🐔 Poulet', '🐟 Saumon', '🫘 Lentilles', '🥛 Yaourt grec'] },
    g: { label: 'Glucides ⚡', color: '#A05C1A', bg: '#FDF0E6', desc: 'L\'essence du corps. Préfère les lents (avoine, riz complet) aux rapides.', foods: ['🌾 Avoine', '🍠 Patate douce', '🍚 Riz complet', '🍌 Banane'] },
    l: { label: 'Lipides 🫒', color: '#3A5E85', bg: '#E8EFF7', desc: 'Pas l\'ennemi ! Ils fabriquent tes hormones et transportent les vitamines.', foods: ['🫒 Huile olive', '🥑 Avocat', '🌰 Noix', '🐟 Sardines'] },
    f: { label: 'Fibres 🥦', color: '#6040A0', bg: '#F0ECF8', desc: 'Le service de nettoyage intestinal. Objectif : 25–30g/jour.', foods: ['🥦 Brocoli', '🍎 Pomme', '🫘 Lentilles', '🥕 Carottes'] },
    m: { label: 'Vitamines ✨', color: '#8B5A30', bg: '#F7EFE8', desc: 'Vit. D, Fer, Magnésium, Oméga-3 — les vrais coupables quand tu te sens à plat.', foods: ['☀️ Soleil (Vit. D)', '🩸 Lentilles (Fer)', '🦴 Amandes (Magnésium)', '🧠 Noix (Oméga-3)'] },
  };

  const info = macroInfo[activeTab];

  return (
    <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false}>
      <Text style={styles.sectionTitle}>Nutrition</Text>

      <Card>
        <Label text="Calories aujourd'hui" />
        <Text style={styles.calBig}>{totalCal} <Text style={styles.muted}>kcal</Text></Text>
        <View style={styles.stepsBarBg}>
          <View style={[styles.stepsBarFill, { width: `${Math.min(totalCal / 1800, 1) * 100}%`, backgroundColor: C.green }]} />
        </View>
        <Text style={styles.muted}>Objectif : 1800 kcal</Text>
        <View style={[styles.macroRow, { marginTop: 14 }]}>
          <MacroChip value={`${totalP}g`} label="Protéines" />
          <MacroChip value={`${totalG}g`} label="Glucides" />
          <MacroChip value={`${totalL}g`} label="Lipides" />
        </View>
      </Card>

      <Card>
        <Label text="Comprendre mon assiette" />
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 14 }}>
          {Object.entries(macroInfo).map(([k, v]) => (
            <TouchableOpacity
              key={k}
              onPress={() => setActiveTab(k)}
              style={[styles.mlBtn, activeTab === k && { backgroundColor: v.color, borderColor: v.color }]}
            >
              <Text style={[styles.mlBtnText, activeTab === k && { color: '#fff' }]}>{v.label}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
        <View style={[styles.mlHeader, { backgroundColor: info.bg }]}>
          <Text style={[styles.mlTitle, { color: info.color }]}>{info.label}</Text>
          <Text style={[styles.mlDesc, { color: info.color }]}>{info.desc}</Text>
        </View>
        <View style={styles.foodPills}>
          {info.foods.map((f: string) => (
            <View key={f} style={styles.foodPill}><Text style={styles.foodPillText}>{f}</Text></View>
          ))}
        </View>
      </Card>

      <Card style={{ marginBottom: 32 }}>
        <View style={styles.secHeader}>
          <Label text="Repas du jour" />
        </View>
        {state.meals.length === 0 && <Text style={styles.emptyText}>Aucun repas ajouté.</Text>}
        {state.meals.map((m: any, i: number) => (
          <View key={i} style={styles.mealRow}>
            <View style={[styles.mealIcon, { backgroundColor: '#EEF6EE' }]}>
              <Text style={{ fontSize: 18 }}>🥗</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.mealName}>{m.n}</Text>
              <Text style={styles.mealTime}>{m.k} kcal · P:{m.p}g G:{m.g}g L:{m.l}g</Text>
            </View>
          </View>
        ))}
        <TouchableOpacity style={styles.addBtn} onPress={openLog}>
          <View style={styles.addIcon}><Text style={{ color: '#fff', fontSize: 18 }}>+</Text></View>
          <Text style={styles.addBtnText}>Ajouter un repas</Text>
        </TouchableOpacity>
      </Card>
    </ScrollView>
  );
}

function ActivityScreen({ state, dispatch }: any) {
  const [stepsInput, setStepsInput] = useState('');
  const pct = Math.min(state.steps / 8000, 1);
  const rem = Math.max(8000 - state.steps, 0);

  return (
    <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false}>
      <Text style={styles.sectionTitle}>Activité</Text>

      <Card style={{ alignItems: 'center', paddingVertical: 28 }}>
        <View style={{ position: 'relative', marginBottom: 14 }}>
          <RingProgress value={state.steps} max={8000} color={C.peach} size={120} />
          <View style={[styles.ringCenter, { width: 120, height: 120 }]}>
            <Text style={[styles.ringVal, { fontSize: 24 }]}>{state.steps.toLocaleString('fr')}</Text>
            <Text style={styles.ringUnit}>pas</Text>
          </View>
        </View>
        <Text style={styles.stepsBig}>{state.steps.toLocaleString('fr')} pas</Text>
        <Text style={styles.muted}>Objectif : 8 000 pas</Text>
        <Text style={[styles.stepsMsg, { textAlign: 'center', marginTop: 10 }]}>
          {rem === 0 ? '🎉 Objectif atteint ! Bravo !' : `Encore ${rem.toLocaleString('fr')} pas — une promenade de ${Math.round(rem / 100)} min !`}
        </Text>
      </Card>

      <CardBeige>
        <Text style={{ fontSize: 14, color: C.text, lineHeight: 22 }}>
          🌿 Le mouvement, c'est du bien-être — pas une punition. Même 10 minutes de marche après le dîner font une vraie différence.
        </Text>
      </CardBeige>

      <Card style={{ marginBottom: 32 }}>
        <Label text="Entrer mes pas manuellement" />
        <View style={{ flexDirection: 'row', gap: 10, alignItems: 'center' }}>
          <TextInput
            style={[styles.ingInput, { flex: 1 }]}
            placeholder="Ex : 6000"
            placeholderTextColor={C.muted}
            value={stepsInput}
            onChangeText={setStepsInput}
            keyboardType="numeric"
          />
          <TouchableOpacity
            style={styles.ingAddBtn}
            onPress={() => {
              const v = parseInt(stepsInput);
              if (!isNaN(v) && v >= 0 && v <= 50000) {
                dispatch({ type: 'SET_STEPS', steps: v });
                setStepsInput('');
              }
            }}
          >
            <Text style={{ color: '#fff', fontWeight: '500' }}>Sauver</Text>
          </TouchableOpacity>
        </View>
      </Card>
    </ScrollView>
  );
}

function RecipesScreen({ state, dispatch }: any) {
  const [ing, setIng] = useState('');
  const [filter, setFilter] = useState('all');
  const filters = [
    { k: 'all', l: 'Tout' }, { k: 'rapide', l: '⏱ Rapide' },
    { k: 'proteine', l: '💪 Protéiné' }, { k: 'leger', l: '🌿 Léger' },
    { k: 'diner', l: '🌙 Dîner' }, { k: 'lunch', l: '☀️ Lunch' },
  ];

  const addIng = () => {
    if (ing.trim() && !state.ingredients.includes(ing.trim())) {
      dispatch({ type: 'ADD_INGREDIENT', ing: ing.trim() });
      setIng('');
    }
  };

  const filtered = RECIPES.filter(r => filter === 'all' || r.tags.includes(filter));

  return (
    <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
      <Text style={styles.sectionTitle}>Recettes</Text>

      <Card>
        <Label text="Qu'est-ce que t'as dans ton frigo ?" />
        <View style={styles.ingRow}>
          <TextInput
            style={[styles.ingInput, { flex: 1 }]}
            placeholder="Ex : poulet, courgette…"
            placeholderTextColor={C.muted}
            value={ing}
            onChangeText={setIng}
            onSubmitEditing={addIng}
            returnKeyType="done"
          />
          <TouchableOpacity style={styles.ingAddBtn} onPress={addIng}>
            <Text style={{ color: '#fff', fontSize: 18 }}>+</Text>
          </TouchableOpacity>
        </View>
        <View style={styles.tagsWrap}>
          {state.ingredients.map((i: string, idx: number) => (
            <TouchableOpacity key={idx} onPress={() => dispatch({ type: 'REMOVE_INGREDIENT', idx })}>
              <View style={styles.ingTag}><Text style={styles.ingTagText}>{i} ×</Text></View>
            </TouchableOpacity>
          ))}
        </View>
      </Card>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterRow}>
        {filters.map(f => (
          <TouchableOpacity
            key={f.k}
            style={[styles.filterBtn, filter === f.k && styles.filterBtnActive]}
            onPress={() => setFilter(f.k)}
          >
            <Text style={[styles.filterBtnText, filter === f.k && { color: '#fff' }]}>{f.l}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {filtered.map((r, i) => (
        <View key={i} style={styles.recipeCard}>
          <View style={styles.recipeThumb}><Text style={{ fontSize: 28 }}>{r.emoji}</Text></View>
          <View style={{ flex: 1 }}>
            <Text style={styles.recipeName}>{r.name}</Text>
            <Text style={styles.recipeMeta}>{r.time} min · {r.kcal} kcal</Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 4 }}>
              {r.tags.map(t => (
                <View key={t} style={[styles.tag, { backgroundColor: C.greenLight }]}>
                  <Text style={[styles.tagText, { color: C.greenDark }]}>{t}</Text>
                </View>
              ))}
            </View>
          </View>
        </View>
      ))}
      <View style={{ height: 32 }} />
    </ScrollView>
  );
}

function ProfileScreen({ state, dispatch }: any) {
  const goalMap: Record<string, string> = {
    'manger-mieux': 'Manger mieux au quotidien',
    'energie': "Avoir plus d'énergie",
    'equilibre': 'Trouver l\'équilibre',
    'poids': 'Gérer mon poids sereinement',
  };
  const dietMap: Record<string, string> = {
    'tout': 'Tout', 'vege': 'Végétarien(ne)', 'vegan': 'Vegan', 'sans-gluten': 'Sans gluten',
  };

  return (
    <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false}>
      <View style={styles.profileHeader}>
        <View style={[styles.profileAvatar]}>
          <Text style={styles.profileAvatarText}>{state.name.charAt(0).toUpperCase()}</Text>
        </View>
        <Text style={styles.profileName}>{state.name}</Text>
        <Text style={styles.muted}>{goalMap[state.goal] || 'Manger mieux au quotidien'}</Text>
      </View>

      <Card>
        <Label text="Objectifs" />
        {[
          ['Calories par jour', '1 800 kcal'],
          ['Objectif de pas', '8 000 pas'],
          ["Verres d'eau", '8 verres'],
        ].map(([l, v]) => (
          <View key={l} style={styles.prefRow}>
            <Text style={styles.prefLabel}>{l}</Text>
            <Text style={styles.muted}>{v}</Text>
          </View>
        ))}
      </Card>

      <Card>
        <Label text="Rappels" />
        {[
          { key: 'water', label: 'Hydratation', sub: 'Toutes les 2h', emoji: '💧', bg: '#E8EFF7' },
          { key: 'meal', label: 'Repas', sub: '8h, 12h, 19h', emoji: '🍽️', bg: '#EBF4EE' },
          { key: 'walk', label: 'Marche', sub: 'Après 2h assis(e)', emoji: '👟', bg: '#FDF0E6' },
        ].map(r => (
          <View key={r.key} style={styles.prefRow}>
            <View style={[styles.reminderIcon, { backgroundColor: r.bg }]}>
              <Text style={{ fontSize: 16 }}>{r.emoji}</Text>
            </View>
            <View style={{ flex: 1, marginLeft: 12 }}>
              <Text style={styles.prefLabel}>{r.label}</Text>
              <Text style={styles.muted}>{r.sub}</Text>
            </View>
            <TouchableOpacity
              style={[styles.toggle, { backgroundColor: state.reminders[r.key] ? C.green : C.border }]}
              onPress={() => dispatch({ type: 'TOGGLE_REMINDER', key: r.key })}
            />
          </View>
        ))}
      </Card>

      <Card>
        <Label text="Mon alimentation" />
        <View style={styles.prefRow}>
          <Text style={styles.prefLabel}>Régime alimentaire</Text>
          <Text style={styles.muted}>{dietMap[state.diet] || 'Tout'}</Text>
        </View>
      </Card>

      <Text style={[styles.muted, { textAlign: 'center', marginVertical: 24 }]}>NŌRI v1.0 · Fait avec 🌿 pour toi</Text>
    </ScrollView>
  );
}

// ─── LOG MODAL ────────────────────────────────────────────────────────────────
function LogModal({ visible, onClose, onAdd }: any) {
  const [query, setQuery] = useState('');
  const filtered = FOODS.filter(f => f.n.toLowerCase().includes(query.toLowerCase()));

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <TouchableOpacity style={styles.modalOverlay} activeOpacity={1} onPress={onClose} />
        <View style={styles.modalSheet}>
          <View style={styles.modalHandle} />
          <Text style={styles.modalTitle}>Ajouter un repas</Text>
          <TextInput
            style={styles.searchInput}
            placeholder="Chercher un aliment…"
            placeholderTextColor={C.muted}
            value={query}
            onChangeText={setQuery}
            autoFocus
          />
          <ScrollView showsVerticalScrollIndicator={false}>
            {filtered.map((f, i) => (
              <View key={i} style={styles.foodItem}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.foodName}>{f.n}</Text>
                  <Text style={styles.foodKcal}>{f.k} kcal · P:{f.p}g G:{f.g}g L:{f.l}g</Text>
                </View>
                <TouchableOpacity style={styles.foodAddBtn} onPress={() => { onAdd(f); onClose(); }}>
                  <Text style={{ color: '#fff', fontWeight: '500' }}>+</Text>
                </TouchableOpacity>
              </View>
            ))}
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

// ─── APP STATE / REDUCER ──────────────────────────────────────────────────────
const initialState = {
  name: '', goal: '', diet: '',
  meals: [], water: 0, steps: 4200,
  ingredients: [],
  reminders: { water: true, meal: true, walk: false },
};

function reducer(state: any, action: any) {
  switch (action.type) {
    case 'LOAD': return { ...state, ...action.data };
    case 'SET_NAME': return { ...state, name: action.name };
    case 'SET_GOAL': return { ...state, goal: action.goal };
    case 'SET_DIET': return { ...state, diet: action.diet };
    case 'ADD_MEAL': return { ...state, meals: [...state.meals, action.meal] };
    case 'SET_WATER': return { ...state, water: action.water };
    case 'SET_STEPS': return { ...state, steps: action.steps };
    case 'ADD_INGREDIENT': return { ...state, ingredients: [...state.ingredients, action.ing] };
    case 'REMOVE_INGREDIENT': return { ...state, ingredients: state.ingredients.filter((_: any, i: number) => i !== action.idx) };
    case 'TOGGLE_REMINDER': return { ...state, reminders: { ...state.reminders, [action.key]: !state.reminders[action.key] } };
    default: return state;
  }
}

// ─── ONBOARDING ───────────────────────────────────────────────────────────────
function Onboarding({ onDone }: { onDone: (data: any) => void }) {
  const [step, setStep] = useState(1);
  const [name, setName] = useState('');
  const [goal, setGoal] = useState('');
  const [diet, setDiet] = useState('');

  const goals = [
    { k: 'manger-mieux', l: '🥗 Manger plus sainement au quotidien' },
    { k: 'energie', l: '⚡ Avoir plus d\'énergie' },
    { k: 'equilibre', l: '⚖️ Trouver l\'équilibre sans me priver' },
    { k: 'poids', l: '🎯 Gérer mon poids sereinement' },
  ];
  const diets = [
    { k: 'tout', l: '🍗 Je mange de tout' },
    { k: 'vege', l: '🥦 Végétarien(ne)' },
    { k: 'vegan', l: '🌱 Vegan' },
    { k: 'sans-gluten', l: '🌾 Sans gluten' },
  ];

  const next = () => {
    if (step === 5) { onDone({ name: name || 'toi', goal, diet }); return; }
    setStep(s => s + 1);
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: C.bg }}>
      <View style={{ flex: 1, padding: 28, justifyContent: 'space-between' }}>
        {step === 1 && (
          <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', gap: 16 }}>
            <Text style={{ fontSize: 56 }}>🌿</Text>
            <Text style={[styles.greeting, { fontSize: 48, textAlign: 'center' }]}>NŌRI</Text>
            <Text style={[styles.muted, { textAlign: 'center', lineHeight: 24 }]}>Ton compagnon nutrition.{'\n'}Bienveillant. Simple. Sans obsession.</Text>
            <View style={{ backgroundColor: C.greenLight, borderRadius: 16, padding: 18, marginTop: 16 }}>
              <Text style={{ color: C.greenDark, textAlign: 'center', lineHeight: 22 }}>"Mange mieux. Bouge plus.{'\n'}Sans y penser."</Text>
            </View>
          </View>
        )}
        {step === 2 && (
          <View style={{ flex: 1, justifyContent: 'center', gap: 16 }}>
            <Text style={styles.obH}>Comment tu t'appelles ? 👋</Text>
            <Text style={styles.muted}>Pour personnaliser ton expérience.</Text>
            <TextInput style={styles.obInput} placeholder="Ton prénom…" placeholderTextColor={C.muted} value={name} onChangeText={setName} autoFocus />
          </View>
        )}
        {step === 3 && (
          <View style={{ flex: 1, justifyContent: 'center', gap: 12 }}>
            <Text style={styles.obH}>Quel est ton objectif ? 🎯</Text>
            <Text style={[styles.muted, { marginBottom: 8 }]}>Choisis ce qui te correspond le mieux.</Text>
            {goals.map(g => (
              <TouchableOpacity key={g.k} style={[styles.obOpt, goal === g.k && styles.obOptSelected]} onPress={() => setGoal(g.k)}>
                <Text style={[styles.obOptText, goal === g.k && { color: C.greenDark }]}>{g.l}</Text>
              </TouchableOpacity>
            ))}
          </View>
        )}
        {step === 4 && (
          <View style={{ flex: 1, justifyContent: 'center', gap: 12 }}>
            <Text style={styles.obH}>Ton alimentation ? 🥗</Text>
            <Text style={[styles.muted, { marginBottom: 8 }]}>Pas de jugement — pour mieux t'aider.</Text>
            {diets.map(d => (
              <TouchableOpacity key={d.k} style={[styles.obOpt, diet === d.k && styles.obOptSelected]} onPress={() => setDiet(d.k)}>
                <Text style={[styles.obOptText, diet === d.k && { color: C.greenDark }]}>{d.l}</Text>
              </TouchableOpacity>
            ))}
          </View>
        )}
        {step === 5 && (
          <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', gap: 16 }}>
            <Text style={{ fontSize: 56 }}>✨</Text>
            <Text style={[styles.obH, { textAlign: 'center' }]}>C'est parti, {name || 'toi'} !</Text>
            <Text style={[styles.muted, { textAlign: 'center', lineHeight: 24 }]}>NŌRI est prêt à t'accompagner.{'\n'}Un petit pas à la fois.</Text>
            <View style={{ backgroundColor: C.greenLight, borderRadius: 16, padding: 18 }}>
              <Text style={{ color: C.greenDark, lineHeight: 22 }}>🌿 Il n'y a pas de "parfait". Juste des petites décisions qui s'accumulent.</Text>
            </View>
          </View>
        )}

        <View style={{ gap: 12 }}>
          <View style={{ flexDirection: 'row', gap: 6, justifyContent: 'center', marginBottom: 8 }}>
            {[1,2,3,4,5].map(i => (
              <View key={i} style={[styles.obDot, i <= step && styles.obDotActive, i === step && { width: 20 }]} />
            ))}
          </View>
          <TouchableOpacity style={styles.btnPrimary} onPress={next}>
            <Text style={styles.btnPrimaryText}>{step === 5 ? 'Commencer mon aventure 🌿' : 'Continuer →'}</Text>
          </TouchableOpacity>
          {step > 1 && (
            <TouchableOpacity onPress={() => setStep(s => s - 1)}>
              <Text style={[styles.muted, { textAlign: 'center' }]}>← Retour</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
    </SafeAreaView>
  );
}

// ─── MAIN APP ─────────────────────────────────────────────────────────────────
export default function App() {
  const [state, dispatch] = React.useReducer(reducer, initialState);
  const [ready, setReady] = useState(false);
  const [activeTab, setActiveTab] = useState('home');
  const [logVisible, setLogVisible] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem('nori_state').then(data => {
      if (data) dispatch({ type: 'LOAD', data: JSON.parse(data) });
      setReady(true);
    });
  }, []);

  useEffect(() => {
    if (ready) AsyncStorage.setItem('nori_state', JSON.stringify(state));
  }, [state, ready]);

  if (!ready) return null;

  if (!state.name) {
    return <Onboarding onDone={data => dispatch({ type: 'LOAD', data })} />;
  }

  const tabs = [
    { k: 'home', l: 'Accueil', icon: '🏠' },
    { k: 'nutrition', l: 'Nutrition', icon: '🥗' },
    { k: 'activity', l: 'Activité', icon: '👟' },
    { k: 'recipes', l: 'Recettes', icon: '🌿' },
    { k: 'profile', l: 'Profil', icon: '👤' },
  ];

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: C.bg }}>
      <StatusBar barStyle="dark-content" backgroundColor={C.bg} />
      <View style={{ flex: 1 }}>
        {activeTab === 'home' && <HomeScreen state={state} dispatch={dispatch} openLog={() => setLogVisible(true)} />}
        {activeTab === 'nutrition' && <NutritionScreen state={state} openLog={() => setLogVisible(true)} />}
        {activeTab === 'activity' && <ActivityScreen state={state} dispatch={dispatch} />}
        {activeTab === 'recipes' && <RecipesScreen state={state} dispatch={dispatch} />}
        {activeTab === 'profile' && <ProfileScreen state={state} dispatch={dispatch} />}

        <LogModal
          visible={logVisible}
          onClose={() => setLogVisible(false)}
          onAdd={(f: any) => dispatch({ type: 'ADD_MEAL', meal: f })}
        />

        <View style={styles.tabbar}>
          {tabs.map(t => (
            <TouchableOpacity key={t.k} style={styles.tabItem} onPress={() => setActiveTab(t.k)}>
              <Text style={{ fontSize: 20 }}>{t.icon}</Text>
              <Text style={[styles.tabLabel, activeTab === t.k && { color: C.green }]}>{t.l}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>
    </SafeAreaView>
  );
}

// ─── STYLES ───────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  scroll: { flex: 1, paddingHorizontal: 16 },
  topbar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', paddingTop: 16, paddingBottom: 8 },
  greeting: { fontFamily: 'Georgia', fontSize: 22, color: C.text },
  greetingSub: { fontSize: 13, color: C.muted, marginTop: 3 },
  sectionTitle: { fontFamily: 'Georgia', fontSize: 22, color: C.text, marginTop: 16, marginBottom: 8 },
  avatar: { width: 38, height: 38, borderRadius: 19, backgroundColor: C.green, alignItems: 'center', justifyContent: 'center' },
  avatarText: { color: '#fff', fontWeight: '500', fontSize: 15 },
  card: { backgroundColor: C.card, borderRadius: 20, borderWidth: 0.5, borderColor: C.border, padding: 18, marginBottom: 14 },
  cardBeige: { backgroundColor: C.beige, borderRadius: 20, padding: 18, marginBottom: 14 },
  label: { fontSize: 11, color: C.muted, textTransform: 'uppercase', letterSpacing: 1, fontWeight: '500', marginBottom: 12 },
  muted: { fontSize: 13, color: C.muted },
  secHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  ringsRow: { flexDirection: 'row', gap: 10 },
  ringBlock: { flex: 1, alignItems: 'center', gap: 6 },
  ringCenter: { position: 'absolute', width: 96, height: 96, alignItems: 'center', justifyContent: 'center' },
  ringVal: { fontSize: 16, fontWeight: '500', color: C.text },
  ringUnit: { fontSize: 10, color: C.muted },
  ringName: { fontSize: 12, fontWeight: '500', color: C.text },
  ringGoal: { fontSize: 11, color: C.muted },
  ringDivider: { width: 1, backgroundColor: C.beige, marginVertical: 10 },
  macroRow: { flexDirection: 'row', gap: 8 },
  macroChip: { flex: 1, padding: 8, borderRadius: 12, backgroundColor: C.beige, alignItems: 'center' },
  macroVal: { fontSize: 14, fontWeight: '500', color: C.text },
  macroLabel: { fontSize: 10, color: C.muted, textTransform: 'uppercase', letterSpacing: 0.5 },
  mealRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 10, borderBottomWidth: 0.5, borderBottomColor: C.beige },
  mealIcon: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  mealName: { fontSize: 14, fontWeight: '500', color: C.text },
  mealTime: { fontSize: 12, color: C.muted, marginTop: 2 },
  mealKcal: { fontSize: 13, fontWeight: '500', color: C.green },
  emptyText: { fontSize: 13, color: C.muted, paddingVertical: 10 },
  addBtn: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 12, borderRadius: 14, borderWidth: 1.5, borderColor: '#B8D4C2', borderStyle: 'dashed', marginTop: 10 },
  addIcon: { width: 24, height: 24, borderRadius: 12, backgroundColor: C.green, alignItems: 'center', justifyContent: 'center' },
  addBtnText: { color: C.green, fontSize: 14, fontWeight: '500' },
  waterGrid: { flexDirection: 'row', gap: 6, flexWrap: 'wrap', marginTop: 10 },
  waterDot: { width: 32, height: 40, borderRadius: 16, borderWidth: 1.5, borderColor: '#B8D4C2', alignItems: 'center', justifyContent: 'center' },
  waterDotFilled: { backgroundColor: C.green, borderColor: C.green },
  tipCard: { backgroundColor: C.green, borderRadius: 20, padding: 18, flexDirection: 'row', marginBottom: 14 },
  tipLabel: { fontSize: 10, color: 'rgba(255,255,255,0.65)', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 4 },
  tipText: { fontSize: 14, color: '#fff', lineHeight: 21 },
  stepsBig: { fontSize: 28, fontWeight: '500', color: C.text, marginVertical: 4 },
  stepsBarBg: { height: 10, backgroundColor: C.beige, borderRadius: 5, marginVertical: 8, overflow: 'hidden' },
  stepsBarFill: { height: '100%', borderRadius: 5, backgroundColor: C.peach },
  stepsMsg: { fontSize: 13, color: C.green, fontWeight: '500' },
  calBig: { fontSize: 36, fontWeight: '500', color: C.text },
  mlBtn: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20, borderWidth: 1.5, borderColor: C.border, marginRight: 8 },
  mlBtnText: { fontSize: 12, fontWeight: '500', color: C.muted },
  mlHeader: { borderRadius: 14, padding: 14, marginBottom: 12 },
  mlTitle: { fontSize: 18, fontWeight: '500', marginBottom: 6 },
  mlDesc: { fontSize: 14, lineHeight: 21 },
  foodPills: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  foodPill: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20, backgroundColor: C.beige, borderWidth: 0.5, borderColor: C.border },
  foodPillText: { fontSize: 13, fontWeight: '500', color: C.text },
  ingRow: { flexDirection: 'row', gap: 8, marginBottom: 12 },
  ingInput: { paddingHorizontal: 14, paddingVertical: 12, borderRadius: 14, borderWidth: 1.5, borderColor: C.border, backgroundColor: C.card, fontSize: 15, color: C.text },
  ingAddBtn: { paddingHorizontal: 18, paddingVertical: 12, borderRadius: 14, backgroundColor: C.green, justifyContent: 'center', alignItems: 'center' },
  tagsWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  ingTag: { paddingHorizontal: 14, paddingVertical: 7, borderRadius: 20, backgroundColor: C.greenLight },
  ingTagText: { fontSize: 13, fontWeight: '500', color: C.greenDark },
  filterRow: { marginBottom: 14 },
  filterBtn: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20, borderWidth: 1.5, borderColor: C.border, backgroundColor: C.card, marginRight: 8 },
  filterBtnActive: { backgroundColor: C.green, borderColor: C.green },
  filterBtnText: { fontSize: 13, fontWeight: '500', color: C.muted },
  recipeCard: { backgroundColor: C.card, borderRadius: 20, borderWidth: 0.5, borderColor: C.border, padding: 16, marginBottom: 12, flexDirection: 'row', gap: 14, alignItems: 'center' },
  recipeThumb: { width: 64, height: 64, borderRadius: 14, backgroundColor: C.beige, alignItems: 'center', justifyContent: 'center' },
  recipeName: { fontSize: 15, fontWeight: '500', color: C.text, marginBottom: 4 },
  recipeMeta: { fontSize: 12, color: C.muted, marginBottom: 8 },
  tag: { paddingHorizontal: 9, paddingVertical: 3, borderRadius: 8, marginRight: 4 },
  tagText: { fontSize: 11, fontWeight: '500' },
  profileHeader: { alignItems: 'center', paddingTop: 20, paddingBottom: 10 },
  profileAvatar: { width: 72, height: 72, borderRadius: 36, backgroundColor: C.green, alignItems: 'center', justifyContent: 'center', marginBottom: 12 },
  profileAvatarText: { fontSize: 28, color: '#fff', fontWeight: '500' },
  profileName: { fontFamily: 'Georgia', fontSize: 22, color: C.text, marginBottom: 4 },
  prefRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 14, borderBottomWidth: 0.5, borderBottomColor: C.beige },
  prefLabel: { fontSize: 15, color: C.text },
  reminderIcon: { width: 38, height: 38, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  toggle: { width: 44, height: 26, borderRadius: 13 },
  tabbar: { flexDirection: 'row', borderTopWidth: 0.5, borderTopColor: C.border, backgroundColor: 'rgba(250,248,245,0.96)', paddingVertical: 8 },
  tabItem: { flex: 1, alignItems: 'center', gap: 3, paddingVertical: 4 },
  tabLabel: { fontSize: 10, color: '#C0BDB5', fontWeight: '500' },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.35)' },
  modalSheet: { backgroundColor: C.bg, borderRadius: 24, padding: 20, maxHeight: '80%' },
  modalHandle: { width: 36, height: 4, backgroundColor: C.border, borderRadius: 2, alignSelf: 'center', marginBottom: 20 },
  modalTitle: { fontFamily: 'Georgia', fontSize: 22, color: C.text, marginBottom: 16 },
  searchInput: { padding: 14, borderRadius: 14, borderWidth: 1.5, borderColor: C.border, backgroundColor: C.card, fontSize: 15, color: C.text, marginBottom: 14 },
  foodItem: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12, borderBottomWidth: 0.5, borderBottomColor: C.beige },
  foodName: { fontSize: 14, fontWeight: '500', color: C.text },
  foodKcal: { fontSize: 12, color: C.muted },
  foodAddBtn: { backgroundColor: C.green, borderRadius: 10, paddingHorizontal: 14, paddingVertical: 6 },
  obH: { fontFamily: 'Georgia', fontSize: 26, color: C.text, lineHeight: 34 },
  obInput: { padding: 14, borderRadius: 14, borderWidth: 1.5, borderColor: C.border, backgroundColor: C.card, fontSize: 16, color: C.text },
  obOpt: { padding: 14, borderRadius: 14, borderWidth: 1.5, borderColor: C.border, backgroundColor: C.card },
  obOptSelected: { borderColor: C.green, backgroundColor: C.greenLight },
  obOptText: { fontSize: 15, fontWeight: '500', color: C.text },
  obDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: C.border },
  obDotActive: { backgroundColor: C.green },
  btnPrimary: { backgroundColor: C.green, borderRadius: 14, padding: 16, alignItems: 'center' },
  btnPrimaryText: { color: '#fff', fontSize: 16, fontWeight: '500' },
});
