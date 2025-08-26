import React, { useState, useEffect } from 'react';
import { Box, Button, Input, VStack, Image, Text, Heading, SimpleGrid } from '@chakra-ui/react';

const App = () => {
  const [loading, setLoading] = useState(false);
  const [pokemonName, setPokemonName] = useState('');
  const [pokemonDisplayName, setPokemonDisplayName] = useState('');
  const [pokemonSprite, setPokemonSprite] = useState('');
  const [pokemonUsagePercentage, setPokemonUsagePercentage] = useState('');
  const [recommendedMoves, setRecommendedMoves] = useState([]);
  const [bestTeammates, setBestTeammates] = useState([]);
  const [recommendedItems, setRecommendedItems] = useState([]);
  const [recommendedAbilities, setRecommendedAbilities] = useState([]);
  const [recommendedTeraTypes, setRecommendedTeraTypes] = useState([]);
  const [recommendedEVSpreads, setRecommendedEVSpreads] = useState([]);
  const [highlightedItem, setHighlightedItem] = useState(null);

  function capitalizeEveryWord(str) {
    return str.toLowerCase().split(' ').map(word => {
      return word.split('-').map(part => part.charAt(0).toUpperCase() + part.slice(1)).join('-');
    }).join(' ');
  }

  const getSpriteName = (pokemonName) => {
    let spriteName = pokemonName.toLowerCase();
    if (spriteName.includes("alola")) {
      spriteName = spriteName.replace("alola", "alolan");
    } else if (spriteName.includes("galar")) {
      spriteName = spriteName.replace("galar", "galarian");
    } else if (spriteName.includes("paldea")) {
      spriteName = spriteName.replace("paldea", "paldean");
    } else if (spriteName.includes("hisui")) {
      spriteName = spriteName.replace("hisui", "hisuian");
    } else if (spriteName.includes("-f")) {
      spriteName = spriteName.replace("-f", "-female");
    } else if (spriteName.includes("-m")) {
      spriteName = spriteName.replace("-m", "-male");
    } 
    return spriteName;
  };

  const getPokemonData = async (pokemonName) => {
    try {
      const spriteName = getSpriteName(pokemonName);
      setPokemonSprite(`https://img.pokemondb.net/sprites/home/normal/${spriteName}.png`);
      return pokemonName;
    } catch (error) {
      console.error(`Error fetching Pokémon data for ${pokemonDisplayName}:`, error);
      return 'No data';
    }
  };
  const getPokemonUsage = async (pokemonName) => {
    try {
      const smogonResponse = await fetch('gen9vgc2025regi-0.json');
      const smogonData = await smogonResponse.json();
      const pokemonData = smogonData.data[pokemonName];
      const usagePercentage = (pokemonData.usage * 100).toFixed(2)
      return usagePercentage;
    } catch (error) {
      console.error(`Error fetching Pokémon data for ${pokemonName}:`, error);
      return 'No data';
    }
  };

  const getTeammateSprite = async (teammate) => {
    try {
      const spriteName = getSpriteName(teammate);
      const spriteUrl = `https://img.pokemondb.net/sprites/home/normal/${spriteName}.png`;
      return spriteUrl;
    } catch (error) {
      console.error(`Error fetching teammate sprite for ${pokemonName}:`, error);
      return '';
    }
  };

  const getItemSprite = (itemName) => {
    try {
      const spriteName = itemName.toUpperCase();
      const spritePath = `Items/${spriteName}.png`;
      return spritePath;
    } catch (error) {
      console.error(`Error fetching item sprite for ${itemName}}:`, error);
      return '';
    }
  };

  const getRecommendedEVSpreads = async (pokemonName) => {
    try {
      const cachedData = localStorage.getItem(`evSpreads_${pokemonName}`);
      if (cachedData) {
        return JSON.parse(cachedData);
      }
      const response = await fetch('gen9vgc2024regh-0.json');
      const data = await response.json();
      const pokemonData = data.data[pokemonName];
      const totalUsages = Object.values(pokemonData['Spreads']).reduce((acc, count) => acc + count, 0);
      const sortedSpreads = Object.entries(pokemonData['Spreads'])
        .map(([spread, usage]) => ({
          spread: spread.replace(/:/g, ' / ').replace(/;/g, ' '),
          usage: (usage / totalUsages) * 100
        }))
        .sort((a, b) => b.usage - a.usage)
        .slice(0, 5);
      localStorage.setItem(`evSpreads_${pokemonName}`, JSON.stringify(sortedSpreads));
      return sortedSpreads;
    } catch (error) {
      console.error(`Error fetching recommended EV spreads for ${pokemonName}:`, error);
      return [];
    }
  };

  const getRecommendedTeraTypes = async (pokemonName) => {
    try {
      const cachedData = localStorage.getItem(`teraTypes_${pokemonName}`);
      if (cachedData) {
        return JSON.parse(cachedData);
      }
      const response = await fetch('gen9vgc2024regh-0.json');
      const data = await response.json();
      const pokemonData = data.data[pokemonName];
      const totalUsages = Object.values(pokemonData['Tera Types']).reduce((acc, count) => acc + count, 0);
      const teraTypesAbove2Percent = Object.entries(pokemonData['Tera Types'])
        .map(([teraType, usage]) => ({
          teraType,
          usage: (usage / totalUsages) * 100
        }))
        .sort((a, b) => b.usage - a.usage)
        .slice(0, 5);
      localStorage.setItem(`teraTypes_${pokemonName}`, JSON.stringify(teraTypesAbove2Percent));
      return teraTypesAbove2Percent;
    } catch (error) {
      console.error(`Error fetching recommended Tera types for ${pokemonName}`, error);
      return [];
    }
  };
  const getRecommendedAbilities = async (pokemonName) => {
    try {
      const cachedData = localStorage.getItem(`abilities_${pokemonName}`);
      if (cachedData) {
        return JSON.parse(cachedData);
      }
      const response = await fetch('gen9vgc2024regh-0.json');
      const data = await response.json();
      const pokemonData = data.data[pokemonName];
      const totalUsages = Object.values(pokemonData.Abilities).reduce((acc, count) => acc + count, 0);
      const abilitiesUsage = Object.entries(pokemonData.Abilities)
        .filter(([, usage]) => (usage / totalUsages) * 100)
        .sort(([, a], [, b]) => b - a)
        .map(([ability, usage]) => ({ ability, usage: (usage / totalUsages) * 100 }));
      localStorage.setItem(`abilities_${pokemonName}`, JSON.stringify(abilitiesUsage));
      return abilitiesUsage;
    } catch (error) {
      console.error(`Error fetching abilities for ${pokemonName}`, error);
      return [];
    }
  };

  const getRecommendedItems = async (pokemonName) => {
    try {
      const cachedData = localStorage.getItem(`items_${pokemonName}`);
      if (cachedData) {
        return JSON.parse(cachedData);
      }
      const response = await fetch('gen9vgc2024regh-0.json');
      const data = await response.json();
      const pokemonData = data.data[pokemonName];
      const totalUsages = Object.values(pokemonData.Items).reduce((acc, count) => acc + count, 0);
      const itemsAbove2Percent = Object.entries(pokemonData.Items)
        .filter(([, usage]) => (usage / totalUsages) * 100 > 2)
        .sort(([, a], [, b]) => b - a)
        .map(([item, usage]) => ({ item, usage: (usage / totalUsages) * 100 }));
      localStorage.setItem(`items_${pokemonName}`, JSON.stringify(itemsAbove2Percent));
      return itemsAbove2Percent;
    } catch (error) {
      console.error(`Error fetching recommended items for ${pokemonName}`, error);
      return [];
    }
  };

  const getRecommendedMoves = async (pokemonName) => {
    try {
      const cachedData = localStorage.getItem(`moves_${pokemonName}`);
      if (cachedData) {
        return JSON.parse(cachedData);
      }
      const response = await fetch('gen9vgc2024regh-0.json');
      const data = await response.json();
      const pokemonData = data.data[pokemonName];
      const totalUsages = Object.values(pokemonData.Moves).reduce((acc, count) => acc + count, 0);
      const movesAbove2Percent = Object.entries(pokemonData.Moves)
        .filter(([, usage]) => (usage / totalUsages) * 100 > 2)
        .sort(([, a], [, b]) => b - a)
        .map(([move, usage]) => ({ move, usage: (usage / totalUsages) * 100 }));
      localStorage.setItem(`moves_${pokemonName}`, JSON.stringify(movesAbove2Percent));
      return movesAbove2Percent;
    } catch (error) {
      console.error(`Error fetching recommended moves for ${pokemonName}`, error);
      return [];
    }
  };

  const getBFF = async (pokemonName) => {
    try {
      const cachedData = localStorage.getItem(`teammates_${pokemonName}`);
      if (cachedData) {
        return JSON.parse(cachedData);
      }
      const response = await fetch('gen9vgc2024regh-0.json');
      const data = await response.json();
      const pokemonData = data.data[pokemonName];
      const totalUsages = Object.values(pokemonData.Teammates).reduce((acc, count) => acc + count, 0);
      const teammatesAbove2Percent = await Promise.all(
        Object.entries(pokemonData.Teammates)
          .filter(([, usage]) => (usage / totalUsages) * 100 > 2)
          .sort(([, a], [, b]) => b - a)
          .map(async ([teammate, usage]) => ({
            teammate,
            sprite: await getTeammateSprite(teammate),
            percentage: (usage / totalUsages) * 100
          }))
      );
      localStorage.setItem(`teammates_${pokemonName}`, JSON.stringify(teammatesAbove2Percent));
      return teammatesAbove2Percent;
    } catch (error) {
      console.error(`Error fetching teammates for ${pokemonName}`, error);
      return [];
    }
  };

  const pokemonNameInputted = async () => {
    setLoading(true)
    const name = await getPokemonData(pokemonName.toLowerCase());
    const usage = await getPokemonUsage(capitalizeEveryWord(pokemonName));
    const moves = await getRecommendedMoves(capitalizeEveryWord(pokemonName));
    const teammates = await getBFF(capitalizeEveryWord(pokemonName));
    const items = await getRecommendedItems(capitalizeEveryWord(pokemonName));
    const abilities = await getRecommendedAbilities(capitalizeEveryWord(pokemonName));
    const teraTypes = await getRecommendedTeraTypes(capitalizeEveryWord(pokemonName));
    const evSpreads = await getRecommendedEVSpreads(capitalizeEveryWord(pokemonName));
    setPokemonDisplayName(capitalizeEveryWord(name));
    setPokemonUsagePercentage(usage);
    setRecommendedMoves(moves);
    setBestTeammates(teammates);
    setRecommendedItems(items);
    setRecommendedAbilities(abilities);
    setRecommendedTeraTypes(teraTypes);
    setRecommendedEVSpreads(evSpreads);
    setLoading(false);
  };
  return (
    <Box textAlign="center">
      <Heading>Pokémon Search</Heading>
      <VStack>
        <Input
          placeholder="Enter Pokémon name"
          value={pokemonName}
          onChange={(e) => setPokemonName(capitalizeEveryWord(e.target.value))}
          onKeyPress={(e) => {
            if (e.key === 'Enter') {
              pokemonNameInputted();
            }
          }}
        />
        <Button onClick={pokemonNameInputted}
          style={{
            backgroundColor: 'black',
            color: 'white',
          }}
          onMouseEnter={(e) => {
            e.target.style.backgroundColor = 'white';
            e.target.style.color = 'black';
          }}
          onMouseLeave={(e) => {
            e.target.style.backgroundColor = 'black';
            e.target.style.color = 'white';
          }}
        > Get Info on This Pokemon's Usage
        </Button>
        {loading ? (
          <Box textAlign="center" mt={4}>
            <Image src="pokeball_loading.gif" alt="Loading this might take a little bit"/>
          </Box>
        ) : (
          <VStack>
            {pokemonDisplayName && (
              <VStack>
                <Image src={pokemonSprite} alt={pokemonDisplayName} boxSize="200px" />
                <Text fontSize="xl" style={{ color: 'white' }}>{`${capitalizeEveryWord(pokemonDisplayName)} (${pokemonUsagePercentage}%)`}</Text>
              </VStack>
            )}
            {recommendedAbilities.length > 0 && (
              <VStack align="start">
                <Text fontSize="xl" mt={4} alignSelf="stretch">Ability Usage:</Text>
                <SimpleGrid columns={3} spacing={6}>
                  {recommendedAbilities.map(({ ability, usage }, index) => (
                    <Box key={index} borderWidth="1px" borderRadius="lg" overflow="hidden" p={4} bg="black" shadow="lg">
                      <VStack spacing={2} alignItems="center">
                        <Text textAlign="center" style={{ color: 'white' }}>{ability}: {usage.toFixed(2)}%</Text>
                      </VStack>
                    </Box>
                  ))}
                </SimpleGrid>
              </VStack>
            )}
            {recommendedTeraTypes.length > 0 && (
              <VStack align="start">
                <Text fontSize="lg" mt={4} alignSelf="stretch">Recommended Tera Types:</Text>
                <SimpleGrid columns={5} spacing={6}>
                  {recommendedTeraTypes.map(({ teraType, usage }, index) => (
                    <Box key={index} borderWidth="1px" borderRadius="lg" overflow="hidden" p={4} bg="black" shadow="lg">
                      <VStack spacing={2} alignItems="center">
                        <Text textAlign="center" style={{ color: 'white' }}>{teraType}: {usage.toFixed(2)}%</Text>
                      </VStack>
                    </Box>
                  ))}
                </SimpleGrid>
              </VStack>
            )}
            {recommendedItems.length > 0 && (
              <VStack align="start">
                <Text fontSize="xl" mt={4} alignSelf="stretch">Recommended Items:</Text>
                <SimpleGrid columns={4} spacing={6}>
                  {recommendedItems.map(({ item, usage }, index) => (
                    <Box key={index} borderWidth="1px" borderRadius="lg" overflow="hidden" p={4} bg="black" shadow="lg">
                      <VStack spacing={2} alignItems="center">
                        <Image src={getItemSprite(item)} alt={item} boxSize="50px" />
                        <Text textAlign="center" style={{ color: 'white' }}>{item}: {usage.toFixed(2)}%</Text>
                      </VStack>
                    </Box>
                  ))}
                </SimpleGrid>
              </VStack>
            )}
            {recommendedMoves.length > 0 && (
              <VStack align="start">
                <Text fontSize="xl" mt={4} alignSelf="stretch">Recommended Moves:</Text>
                <SimpleGrid columns={4} spacing={6}>
                  {recommendedMoves.map(({ move, usage }, index) => (
                    <Box key={index} borderWidth="1px" borderRadius="lg" overflow="hidden" p={4} bg="black" shadow="lg">
                      <VStack spacing={2} alignItems="center">
                        <Text textAlign="center" style={{ color: 'white' }}>{move}: {usage.toFixed(2)}%</Text>
                      </VStack>
                    </Box>
                  ))}
                </SimpleGrid>
              </VStack>
            )}
            {recommendedEVSpreads.length > 0 && (
              <VStack align="start">
                <Text fontSize="lg" mt={4} alignSelf="stretch">Recommended EV Spreads:</Text>
                <SimpleGrid columns={5} spacing={6}>
                  {recommendedEVSpreads.map(({ spread, usage }, index) => (
                    <Box key={index} borderWidth="1px" borderRadius="lg" overflow="hidden" p={4} bg="black" shadow="lg" mb={2}>
                      <VStack spacing={2} alignItems="center">
                        <Text textAlign="center" style={{ color: 'white' }}>{spread}</Text>
                        <Text textAlign="center" style={{ color: 'white' }}>{usage.toFixed(2)}%</Text>
                      </VStack>
                    </Box>
                  ))}
                </SimpleGrid>
              </VStack>
            )}
            {bestTeammates.length > 0 && (
              <VStack align="start">
                <Text fontSize="xl" mt={4} alignSelf="stretch">Best Teammates (Usage over 2%):</Text>
                <SimpleGrid columns={5} spacing={6}>
                  {bestTeammates.map(({ teammate, sprite, percentage }, index) => (
                    <Box key={index} borderWidth="1px" borderRadius="lg" overflow="hidden" p={4} bg="black" shadow="lg" mb={2}>
                      <VStack spacing={2} alignItems="center">
                        <Image src={sprite} alt={teammate} boxSize="100px" />
                        <Text textAlign="center" style={{ color: 'white' }}>{teammate}: {percentage.toFixed(2)}%</Text>
                      </VStack>
                    </Box>
                  ))}
                </SimpleGrid>
              </VStack>
            )}
          </VStack>
        )}
      </VStack>
    </Box>
  );
}

export default App;
