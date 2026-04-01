/**
 * Women's Habit Tracker - Main Application Entry Point
 * 
 * This file initializes the application and coordinates the MVC components.
 */

import { HabitModel } from './model/HabitModel.js';
import { StorageManager } from './storage/StorageManager.js';
import { ViewController } from './controller/ViewController.js';
import { FoodSuggestionEngine } from './foodSuggestionEngine.js';

// Initialize application on DOM ready
document.addEventListener('DOMContentLoaded', () => {
    // Create instances
    const storageManager = new StorageManager('women-habit-tracker');
    const habitModel = new HabitModel();
    const foodEngine = new FoodSuggestionEngine(habitModel);
    const viewController = new ViewController(habitModel, storageManager);
    viewController.setFoodEngine(foodEngine);
    
    // Initialize the application
    viewController.init();
});
