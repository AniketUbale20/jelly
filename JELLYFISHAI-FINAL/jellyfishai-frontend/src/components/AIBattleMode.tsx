import React, { useState, useEffect } from 'react';
import { Zap, Trophy, Clock, Code, User, Bot, Play, Pause, RotateCcw, Star, Search, Filter, Tag } from 'lucide-react';

interface Challenge {
  id: string;
  title: string;
  description: string;
  difficulty: 'easy' | 'medium' | 'hard';
  timeLimit: number;
  language: string;
  tags: string[];
  category: string;
  testCases: { input: string; output: string }[];
}

interface AIBattleModeProps {
  onBack: () => void;
}

export const AIBattleMode: React.FC<AIBattleModeProps> = ({ onBack }) => {
  const [selectedChallenge, setSelectedChallenge] = useState<Challenge | null>(null);
  const [userCode, setUserCode] = useState('');
  const [aiCode, setAiCode] = useState('');
  const [timeLeft, setTimeLeft] = useState(0);
  const [isActive, setIsActive] = useState(false);
  const [battleResult, setBattleResult] = useState<'user' | 'ai' | 'tie' | null>(null);
  const [userScore, setUserScore] = useState(0);
  const [aiScore, setAiScore] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedDifficulty, setSelectedDifficulty] = useState<string>('all');
  const [filteredChallenges, setFilteredChallenges] = useState<Challenge[]>([]);

  const challenges: Challenge[] = [
    {
      id: '1',
      title: 'Two Sum Problem',
      description: 'Given an array of integers and a target sum, return indices of two numbers that add up to target.',
      difficulty: 'easy',
      timeLimit: 300, // 5 minutes
      language: 'javascript',
      tags: ['array', 'hash-table', 'two-pointers'],
      category: 'Arrays',
      testCases: [
        { input: '[2,7,11,15], target=9', output: '[0,1]' },
        { input: '[3,2,4], target=6', output: '[1,2]' }
      ]
    },
    {
      id: '2',
      title: 'Binary Tree Traversal',
      description: 'Implement inorder traversal of a binary tree without using recursion.',
      difficulty: 'medium',
      timeLimit: 600, // 10 minutes
      language: 'python',
      tags: ['binary-tree', 'stack', 'iterative'],
      category: 'Trees',
      testCases: [
        { input: 'root = [1,null,2,3]', output: '[1,3,2]' },
        { input: 'root = []', output: '[]' }
      ]
    },
    {
      id: '3',
      title: 'Dynamic Programming - Coin Change',
      description: 'Find minimum number of coins needed to make a given amount.',
      difficulty: 'hard',
      timeLimit: 900, // 15 minutes
      language: 'java',
      tags: ['dynamic-programming', 'greedy', 'optimization'],
      category: 'Dynamic Programming',
      testCases: [
        { input: 'coins = [1,3,4], amount = 6', output: '2' },
        { input: 'coins = [2], amount = 3', output: '-1' }
      ]
    },
    {
      id: '4',
      title: 'Reverse Linked List',
      description: 'Reverse a singly linked list iteratively and recursively.',
      difficulty: 'easy',
      timeLimit: 300,
      language: 'javascript',
      tags: ['linked-list', 'recursion', 'iterative'],
      category: 'Linked Lists',
      testCases: [
        { input: '[1,2,3,4,5]', output: '[5,4,3,2,1]' },
        { input: '[1,2]', output: '[2,1]' }
      ]
    },
    {
      id: '5',
      title: 'Valid Parentheses',
      description: 'Given a string containing just the characters \'()\', \'[]\' and \'{}\', determine if the input string is valid.',
      difficulty: 'easy',
      timeLimit: 240,
      language: 'python',
      tags: ['stack', 'string', 'validation'],
      category: 'Strings',
      testCases: [
        { input: '\"()[]{}\"', output: 'true' },
        { input: '\"([)]\"', output: 'false' }
      ]
    },
    {
      id: '6',
      title: 'Longest Common Subsequence',
      description: 'Find the length of the longest common subsequence between two strings.',
      difficulty: 'medium',
      timeLimit: 720,
      language: 'java',
      tags: ['dynamic-programming', 'string', 'subsequence'],
      category: 'Dynamic Programming',
      testCases: [
        { input: 'text1 = \"abcde\", text2 = \"ace\"', output: '3' },
        { input: 'text1 = \"abc\", text2 = \"abc\"', output: '3' }
      ]
    },
    {
      id: '7',
      title: 'Merge Sort Implementation',
      description: 'Implement merge sort algorithm to sort an array of integers.',
      difficulty: 'medium',
      timeLimit: 600,
      language: 'javascript',
      tags: ['sorting', 'divide-conquer', 'recursion'],
      category: 'Sorting',
      testCases: [
        { input: '[64, 34, 25, 12, 22, 11, 90]', output: '[11, 12, 22, 25, 34, 64, 90]' },
        { input: '[5, 2, 4, 6, 1, 3]', output: '[1, 2, 3, 4, 5, 6]' }
      ]
    },
    {
      id: '8',
      title: 'Graph BFS Traversal',
      description: 'Implement breadth-first search traversal for a graph.',
      difficulty: 'hard',
      timeLimit: 900,
      language: 'python',
      tags: ['graph', 'bfs', 'queue', 'traversal'],
      category: 'Graphs',
      testCases: [
        { input: 'graph = [[1,2],[0,2,3],[0,1,3],[1,2]], start = 0', output: '[0,1,2,3]' },
        { input: 'graph = [[1],[0,2],[1]], start = 0', output: '[0,1,2]' }
      ]
    }
  ];

  // Filter challenges based on search and filters
  useEffect(() => {
    let filtered = challenges;

    // Search filter
    if (searchQuery.trim()) {
      filtered = filtered.filter(challenge =>
        challenge.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        challenge.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        challenge.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase())) ||
        challenge.category.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    // Category filter
    if (selectedCategory !== 'all') {
      filtered = filtered.filter(challenge => challenge.category === selectedCategory);
    }

    // Difficulty filter
    if (selectedDifficulty !== 'all') {
      filtered = filtered.filter(challenge => challenge.difficulty === selectedDifficulty);
    }

    setFilteredChallenges(filtered);
  }, [searchQuery, selectedCategory, selectedDifficulty]);

  // Get unique categories
  const categories = ['all', ...Array.from(new Set(challenges.map(c => c.category)))];

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isActive && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft(timeLeft - 1);
      }, 1000);
    } else if (timeLeft === 0 && isActive) {
      endBattle();
    }
    return () => clearInterval(interval);
  }, [isActive, timeLeft]);

  const startBattle = (challenge: Challenge) => {
    setSelectedChallenge(challenge);
    setTimeLeft(challenge.timeLimit);
    setIsActive(true);
    setUserCode('');
    setAiCode('');
    setBattleResult(null);
    
    // Simulate AI coding with realistic delay
    setTimeout(() => {
      generateAICode(challenge);
    }, Math.random() * 30000 + 60000); // AI takes 1-1.5 minutes
  };

  const generateAICode = (challenge: Challenge) => {
    const aiSolutions = {
      '1': `function twoSum(nums, target) {
    const map = new Map();
    for (let i = 0; i < nums.length; i++) {
        const complement = target - nums[i];
        if (map.has(complement)) {
            return [map.get(complement), i];
        }
        map.set(nums[i], i);
    }
    return [];
}`,
      '2': `def inorderTraversal(root):
    result = []
    stack = []
    current = root
    
    while stack or current:
        while current:
            stack.append(current)
            current = current.left
        current = stack.pop()
        result.append(current.val)
        current = current.right
    
    return result`,
      '3': `public int coinChange(int[] coins, int amount) {
    int[] dp = new int[amount + 1];
    Arrays.fill(dp, amount + 1);
    dp[0] = 0;
    
    for (int i = 1; i <= amount; i++) {
        for (int coin : coins) {
            if (coin <= i) {
                dp[i] = Math.min(dp[i], dp[i - coin] + 1);
            }
        }
    }
    
    return dp[amount] > amount ? -1 : dp[amount];
}`
    };
    
    setAiCode(aiSolutions[challenge.id as keyof typeof aiSolutions] || '// AI solution generating...');
  };

  const endBattle = () => {
    setIsActive(false);
    
    // Simple scoring logic (in real app, would run actual tests)
    const userCodeLength = userCode.trim().length;
    const aiCodeLength = aiCode.trim().length;
    
    if (userCodeLength > 50 && userCode.includes('function') || userCode.includes('def') || userCode.includes('public')) {
      if (userCodeLength < aiCodeLength * 1.2) {
        setBattleResult('user');
        setUserScore(prev => prev + 1);
      } else {
        setBattleResult('ai');
        setAiScore(prev => prev + 1);
      }
    } else {
      setBattleResult('ai');
      setAiScore(prev => prev + 1);
    }
  };

  const clearFilters = () => {
    setSearchQuery('');
    setSelectedCategory('all');
    setSelectedDifficulty('all');
  };

  const resetBattle = () => {
    setSelectedChallenge(null);
    setUserCode('');
    setAiCode('');
    setTimeLeft(0);
    setIsActive(false);
    setBattleResult(null);
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'easy': return 'text-green-400 bg-green-500/20 border-green-500/30';
      case 'medium': return 'text-yellow-400 bg-yellow-500/20 border-yellow-500/30';
      case 'hard': return 'text-red-400 bg-red-500/20 border-red-500/30';
      default: return 'text-gray-400 bg-gray-500/20 border-gray-500/30';
    }
  };

  return (
    <div className="max-w-7xl mx-auto p-6">
      <div className="text-center mb-8">
        <h2 className="text-4xl font-bold text-white mb-4 flex items-center justify-center space-x-3">
          <Zap className="w-10 h-10 text-yellow-400" />
          <span>AI Code Battle Mode</span>
          <Trophy className="w-10 h-10 text-yellow-400" />
        </h2>
        <p className="text-white/70 text-lg">
          Challenge the AI in real-time coding competitions! Test your skills against advanced AI algorithms.
        </p>
      </div>

      {/* Score Board */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-blue-500/20 backdrop-blur-md rounded-2xl p-6 border border-blue-500/30 text-center">
          <User className="w-12 h-12 text-blue-400 mx-auto mb-3" />
          <h3 className="text-white font-bold text-2xl">{userScore}</h3>
          <p className="text-blue-300">Your Wins</p>
        </div>
        
        <div className="bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/20 text-center">
          <div className="flex items-center justify-center space-x-4 mb-3">
            <Star className="w-8 h-8 text-yellow-400" />
            <span className="text-white font-bold text-xl">VS</span>
            <Star className="w-8 h-8 text-yellow-400" />
          </div>
          <p className="text-white/70">Battle Arena</p>
        </div>
        
        <div className="bg-purple-500/20 backdrop-blur-md rounded-2xl p-6 border border-purple-500/30 text-center">
          <Bot className="w-12 h-12 text-purple-400 mx-auto mb-3" />
          <h3 className="text-white font-bold text-2xl">{aiScore}</h3>
          <p className="text-purple-300">AI Wins</p>
        </div>
      </div>

      {!selectedChallenge ? (
        /* Challenge Selection */
        <>
          {/* Search and Filter Section */}
          <div className="bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/20 mb-6">
            <h3 className="text-xl font-semibold text-white mb-4 flex items-center space-x-2">
              <Search className="w-5 h-5" />
              <span>Find Your Challenge</span>
            </h3>
            
            {/* Search Bar */}
            <div className="relative mb-4">
              <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-white/50" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search challenges by topic, algorithm, or keyword..."
                className="w-full pl-12 pr-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-yellow-500 focus:border-transparent"
              />
            </div>

            {/* Filters */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-white/80 text-sm font-medium mb-2">Category</label>
                <select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="w-full px-4 py-2 bg-white/10 border border-white/20 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-yellow-500"
                >
                  {categories.map(category => (
                    <option key={category} value={category} className="bg-gray-800">
                      {category === 'all' ? 'All Categories' : category}
                    </option>
                  ))}
                </select>
              </div>
              
              <div>
                <label className="block text-white/80 text-sm font-medium mb-2">Difficulty</label>
                <select
                  value={selectedDifficulty}
                  onChange={(e) => setSelectedDifficulty(e.target.value)}
                  className="w-full px-4 py-2 bg-white/10 border border-white/20 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-yellow-500"
                >
                  <option value="all" className="bg-gray-800">All Difficulties</option>
                  <option value="easy" className="bg-gray-800">Easy</option>
                  <option value="medium" className="bg-gray-800">Medium</option>
                  <option value="hard" className="bg-gray-800">Hard</option>
                </select>
              </div>
              
              <div className="flex items-end">
                <button
                  onClick={clearFilters}
                  className="w-full bg-gray-500 hover:bg-gray-600 text-white px-4 py-2 rounded-lg font-medium transition-colors flex items-center justify-center space-x-2"
                >
                  <Filter className="w-4 h-4" />
                  <span>Clear Filters</span>
                </button>
              </div>
            </div>

            {/* Search Results Info */}
            <div className="mt-4 flex items-center justify-between">
              <span className="text-white/70 text-sm">
                {filteredChallenges.length} challenge{filteredChallenges.length !== 1 ? 's' : ''} found
              </span>
              {(searchQuery || selectedCategory !== 'all' || selectedDifficulty !== 'all') && (
                <span className="text-yellow-400 text-sm">Filters active</span>
              )}
            </div>
          </div>

          {/* Challenges Grid */}
          <div className="bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/20 mb-8">
            <h3 className="text-2xl font-semibold text-white mb-6">
              {searchQuery ? `Search Results for "${searchQuery}"` : 'Choose Your Challenge'}
            </h3>
            
            {filteredChallenges.length === 0 ? (
              <div className="text-center py-12">
                <Search className="w-16 h-16 text-white/30 mx-auto mb-4" />
                <h4 className="text-white/70 text-lg mb-2">No challenges found</h4>
                <p className="text-white/50 mb-4">Try adjusting your search terms or filters</p>
                <button
                  onClick={clearFilters}
                  className="bg-yellow-500 hover:bg-yellow-600 text-white px-6 py-2 rounded-lg font-medium"
                >
                  Clear All Filters
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredChallenges.map((challenge) => (
              <div key={challenge.id} className="bg-white/5 rounded-xl p-6 border border-white/10 hover:bg-white/10 transition-all duration-200">
                <div className="flex items-center justify-between mb-4">
                  <h4 className="text-white font-bold text-lg">{challenge.title}</h4>
                  <span className={`px-3 py-1 rounded-full text-sm font-medium border ${getDifficultyColor(challenge.difficulty)}`}>
                    {challenge.difficulty}
                  </span>
                </div>
                
                <div className="mb-3">
                  <span className="inline-block px-2 py-1 bg-blue-500/20 text-blue-300 text-xs rounded-full">
                    {challenge.category}
                  </span>
                </div>
                
                <p className="text-white/70 text-sm mb-4">{challenge.description}</p>
                
                {/* Tags */}
                <div className="flex flex-wrap gap-1 mb-4">
                  {challenge.tags.map((tag, index) => (
                    <span key={index} className="inline-flex items-center space-x-1 px-2 py-1 bg-white/10 text-white/70 text-xs rounded">
                      <Tag className="w-3 h-3" />
                      <span>{tag}</span>
                    </span>
                  ))}
                </div>
                
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center space-x-2">
                    <Clock className="w-4 h-4 text-white/60" />
                    <span className="text-white/60 text-sm">{formatTime(challenge.timeLimit)}</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Code className="w-4 h-4 text-white/60" />
                    <span className="text-white/60 text-sm capitalize">{challenge.language}</span>
                  </div>
                </div>
                
                <div className="mb-4">
                  <h5 className="text-white font-medium text-sm mb-2">Test Cases:</h5>
                  {challenge.testCases.slice(0, 1).map((test, index) => (
                    <div key={index} className="bg-black/20 rounded p-2 text-xs">
                      <div className="text-green-400">Input: {test.input}</div>
                      <div className="text-blue-400">Output: {test.output}</div>
                    </div>
                  ))}
                </div>
                
                <button
                  onClick={() => startBattle(challenge)}
                  className="w-full bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white py-3 rounded-lg font-semibold transition-all duration-200 flex items-center justify-center space-x-2"
                >
                  <Play className="w-4 h-4" />
                  <span>Start Battle</span>
                </button>
              </div>
            ))}
              </div>
            )}
          </div>
        </>
      ) : (
        /* Battle Arena */
        <div className="space-y-6">
          {/* Battle Header */}
          <div className="bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/20">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-2xl font-bold text-white">{selectedChallenge.title}</h3>
                <p className="text-white/70">{selectedChallenge.description}</p>
              </div>
              
              <div className="text-center">
                <div className={`text-4xl font-bold mb-2 ${timeLeft < 60 ? 'text-red-400' : 'text-white'}`}>
                  {formatTime(timeLeft)}
                </div>
                <div className="flex items-center space-x-2">
                  {isActive ? (
                    <button
                      onClick={() => setIsActive(false)}
                      className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-lg flex items-center space-x-2"
                    >
                      <Pause className="w-4 h-4" />
                      <span>Pause</span>
                    </button>
                  ) : (
                    <button
                      onClick={() => setIsActive(true)}
                      className="bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded-lg flex items-center space-x-2"
                    >
                      <Play className="w-4 h-4" />
                      <span>Resume</span>
                    </button>
                  )}
                  <button
                    onClick={resetBattle}
                    className="bg-gray-500 hover:bg-gray-600 text-white px-4 py-2 rounded-lg flex items-center space-x-2"
                  >
                    <RotateCcw className="w-4 h-4" />
                    <span>Reset</span>
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Coding Arena */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* User Code */}
            <div className="bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/20">
              <div className="flex items-center space-x-3 mb-4">
                <User className="w-6 h-6 text-blue-400" />
                <h4 className="text-white font-bold text-lg">Your Solution</h4>
              </div>
              <textarea
                value={userCode}
                onChange={(e) => setUserCode(e.target.value)}
                placeholder={`Write your ${selectedChallenge.language} solution here...`}
                className="w-full h-96 bg-black/20 border border-white/20 rounded-lg p-4 text-white font-mono text-sm resize-none focus:outline-none focus:ring-2 focus:ring-blue-500"
                disabled={!isActive}
              />
            </div>

            {/* AI Code */}
            <div className="bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/20">
              <div className="flex items-center space-x-3 mb-4">
                <Bot className="w-6 h-6 text-purple-400" />
                <h4 className="text-white font-bold text-lg">AI Solution</h4>
              </div>
              <div className="w-full h-96 bg-black/20 border border-white/20 rounded-lg p-4 overflow-auto">
                <pre className="text-white font-mono text-sm whitespace-pre-wrap">
                  {aiCode || (isActive ? 'AI is thinking...' : 'AI will start coding soon...')}
                </pre>
              </div>
            </div>
          </div>

          {/* Battle Result */}
          {battleResult && (
            <div className={`backdrop-blur-md rounded-2xl p-6 border text-center ${
              battleResult === 'user' 
                ? 'bg-green-500/20 border-green-500/30' 
                : battleResult === 'ai'
                ? 'bg-red-500/20 border-red-500/30'
                : 'bg-yellow-500/20 border-yellow-500/30'
            }`}>
              <div className="text-4xl mb-4">
                {battleResult === 'user' ? '🎉' : battleResult === 'ai' ? '🤖' : '🤝'}
              </div>
              <h3 className="text-2xl font-bold text-white mb-2">
                {battleResult === 'user' 
                  ? 'You Won!' 
                  : battleResult === 'ai'
                  ? 'AI Won!'
                  : 'It\'s a Tie!'}
              </h3>
              <p className="text-white/70 mb-4">
                {battleResult === 'user' 
                  ? 'Congratulations! Your solution was more efficient!' 
                  : battleResult === 'ai'
                  ? 'AI\'s solution was more optimized. Try again!'
                  : 'Both solutions were equally good!'}
              </p>
              <button
                onClick={resetBattle}
                className="bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white px-8 py-3 rounded-lg font-semibold"
              >
                Next Challenge
              </button>
            </div>
          )}
        </div>
      )}

      {/* Back Button */}
      <div className="flex justify-center mt-8">
        <button
          onClick={onBack}
          className="bg-white/10 hover:bg-white/20 text-white px-8 py-3 rounded-xl font-semibold transition-all duration-200 border border-white/20"
        >
          Back to Main Menu
        </button>
      </div>
    </div>
  );
};