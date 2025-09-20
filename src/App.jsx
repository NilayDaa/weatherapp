import React, { useState, useEffect } from "react";
import axios from "axios";
import {
  ChakraProvider,
  Box,
  Input,
  Button,
  Grid,
  Text,
  Heading,
  VStack,
  HStack,
  IconButton,
  Image,
  Tabs,
  TabList,
  TabPanels,
  Tab,
  TabPanel,
} from "@chakra-ui/react";
import { CloseIcon } from "@chakra-ui/icons";

const API_KEY = import.meta.env.VITE_WEATHER_API_KEY;

// GlassCard wrapper
const GlassCard = ({ children }) => (
  <Box
    bg="rgba(255, 255, 255, 0.15)"
    backdropFilter="blur(10px)"
    borderRadius="md"
    p={4}
    shadow="md"
    border="1px solid rgba(255, 255, 255, 0.3)"
  >
    {children}
  </Box>
);

function App() {
  const [cityInput, setCityInput] = useState("");
  const [cities, setCities] = useState([]);
  const [weatherData, setWeatherData] = useState([]);
  const [searchResult, setSearchResult] = useState(null);

  // Load favourite cities from localStorage
  useEffect(() => {
    const storedCities = JSON.parse(localStorage.getItem("favoriteCities")) || [];
    setCities(storedCities);
  }, []);

  // Fetch weather for favourite cities
  useEffect(() => {
    const fetchWeather = async () => {
      const data = await Promise.all(
        cities.map(async (city) => {
          try {
            const resCurrent = await axios.get(
              `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${API_KEY}&units=metric`
            );
            const resForecast = await axios.get(
              `https://api.openweathermap.org/data/2.5/forecast?q=${city}&appid=${API_KEY}&units=metric`
            );
            const dailyForecast = resForecast.data.list
              .filter((f) => f.dt_txt.includes("12:00:00"))
              .slice(0, 5);

            return { current: resCurrent.data, forecast: dailyForecast };
          } catch {
            return null;
          }
        })
      );
      setWeatherData(data.filter(Boolean));
    };

    if (cities.length > 0) fetchWeather();
    else setWeatherData([]);
  }, [cities]);

  // Search city
  const searchCity = async () => {
    const trimmed = cityInput.trim();
    if (!trimmed) return;

    try {
      const resCurrent = await axios.get(
        `https://api.openweathermap.org/data/2.5/weather?q=${trimmed}&appid=${API_KEY}&units=metric`
      );
      const resForecast = await axios.get(
        `https://api.openweathermap.org/data/2.5/forecast?q=${trimmed}&appid=${API_KEY}&units=metric`
      );

      const dailyForecast = resForecast.data.list
        .filter((f) => f.dt_txt.includes("12:00:00"))
        .slice(0, 5);

      setSearchResult({ current: resCurrent.data, forecast: dailyForecast });
    } catch {
      alert("City not found");
      setSearchResult(null);
    }
  };

  // Add to favourites
  const addToFavourites = (cityName) => {
    if (cities.some((c) => c.toLowerCase() === cityName.toLowerCase())) return;
    const updatedCities = [...cities, cityName];
    setCities(updatedCities);
    localStorage.setItem("favoriteCities", JSON.stringify(updatedCities));
  };

  // Remove city
  const removeCity = (cityName) => {
    const updatedCities = cities.filter(
      (c) => c.toLowerCase() !== cityName.toLowerCase()
    );
    setCities(updatedCities);
    localStorage.setItem("favoriteCities", JSON.stringify(updatedCities));
  };

  // Weather card component
  const WeatherCard = ({ current, forecast, showAdd = false }) => (
    <GlassCard>
      <HStack justifyContent="space-between" mb={2}>
        <Heading size="md">{current.name}</Heading>
        {showAdd ? (
          <Button
            size="sm"
            colorScheme="green"
            onClick={() => addToFavourites(current.name)}
            isDisabled={cities.some((c) => c.toLowerCase() === current.name.toLowerCase())}
          >
            Add to Favourites
          </Button>
        ) : (
          <IconButton
            icon={<CloseIcon />}
            size="sm"
            colorScheme="red"
            onClick={() => removeCity(current.name)}
          />
        )}
      </HStack>

      {/* Current Weather */}
      <VStack spacing={1} align="start" mb={4}>
        <HStack>
          <Image
            boxSize="50px"
            src={`https://openweathermap.org/img/wn/${current.weather[0].icon}@2x.png`}
            alt={current.weather[0].description}
          />
          <Text fontSize="2xl">{current.main.temp} °C</Text>
        </HStack>
        <Text>Weather: {current.weather[0].description}</Text>
        <Text>Humidity: {current.main.humidity}%</Text>
        <Text>Wind: {current.wind.speed} m/s</Text>
      </VStack>

      {/* 5-Day Forecast */}
      <Text fontWeight="bold" mb={2}>
        5-Day Forecast
      </Text>
      <Grid templateColumns="repeat(5, 1fr)" gap={2}>
        {forecast.map((f) => (
          <VStack key={f.dt} spacing={1}>
            <Text fontSize="sm">
              {new Date(f.dt_txt).toLocaleDateString("en-US", { weekday: "short" })}
            </Text>
            <Image
              boxSize="40px"
              src={`https://openweathermap.org/img/wn/${f.weather[0].icon}@2x.png`}
              alt={f.weather[0].description}
            />
            <Text fontSize="sm">{f.main.temp.toFixed(0)}°C</Text>
          </VStack>
        ))}
      </Grid>
    </GlassCard>
  );

  return (
    <ChakraProvider>
      <Box
        minH="100vh"
        minW="100vw"
        p={6}
        bgGradient="linear(to-r, blue.200, purple.300)"
      >
        <VStack spacing={6} w="100%" h="100%" align="center" justify="flex-start">
          <Heading color="white">Weather Forecast App</Heading>

          <Tabs variant="soft-rounded" colorScheme="whiteAlpha" w="100%" maxW="900px">
            <TabList mb="1em">
              <Tab>Home</Tab>
              <Tab>Favourites</Tab>
            </TabList>

            <TabPanels>
              {/* Home Tab */}
              <TabPanel>
                <HStack w="100%" mb={4}>
                  <Input
                    placeholder="Enter city name"
                    value={cityInput}
                    onChange={(e) => setCityInput(e.target.value)}
                    bg="whiteAlpha.800"
                  />
                  <Button colorScheme="blue" onClick={searchCity}>
                    Search
                  </Button>
                </HStack>

                {searchResult && (
                  <Grid templateColumns="repeat(auto-fit, minmax(300px, 1fr))" gap={6}>
                    <WeatherCard {...searchResult} showAdd />
                  </Grid>
                )}
              </TabPanel>

              {/* Favourites Tab */}
              <TabPanel>
                {weatherData.length === 0 ? (
                  <Text color="white">No favourite cities added.</Text>
                ) : (
                  <Grid templateColumns="repeat(auto-fit, minmax(300px, 1fr))" gap={6}>
                    {weatherData.map(({ current, forecast }) => (
                      <WeatherCard key={current.id} current={current} forecast={forecast} />
                    ))}
                  </Grid>
                )}
              </TabPanel>
            </TabPanels>
          </Tabs>
        </VStack>
      </Box>
    </ChakraProvider>
  );
}

export default App;
