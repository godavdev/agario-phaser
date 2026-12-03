import Phaser from 'phaser';
import { Food } from './food';
import { FOOD_COUNT, FOOD_CULL_MARGIN, FOOD_EDGE_MARGIN, WORLD_SIZE } from '../constants';



export class FoodGroup extends Phaser.Physics.Arcade.Group {
    constructor(scene: Phaser.Scene) {
        super(scene.physics.world, scene, {
            classType: Food,
            maxSize: FOOD_COUNT,
            createCallback: (child) => {
                const food = child as Food;
                const body = food.body as Phaser.Physics.Arcade.Body;
                body.setCircle(food.radius);
                body.moves = false;
                body.setAllowGravity(false);
            }
        });

        for (let i = 0; i < FOOD_COUNT; i++) {
            this.spawn()
        }
    }

    spawn() {
        const x = Phaser.Math.Between(FOOD_EDGE_MARGIN, WORLD_SIZE - FOOD_EDGE_MARGIN);
        const y = Phaser.Math.Between(FOOD_EDGE_MARGIN, WORLD_SIZE - FOOD_EDGE_MARGIN);

        const food = this.get(x, y) as Food;
        if (!food) {
            return
        }
        food.randomize();
        food.setActive(true);
        food.setVisible(true);
        const body = food.body as Phaser.Physics.Arcade.Body;
        body.enable = true;
        body.reset(x, y);
        return food;
    }

    recycle(food: Food) {
        if (!food.active) return

        food.setActive(false);
        food.setVisible(false);
        const body = food.body as Phaser.Physics.Arcade.Body;
        body.enable = false;
        this.spawn()
    }

    cull(view: Phaser.Geom.Rectangle) {
        const left = view.x - FOOD_CULL_MARGIN;
        const right = view.x + view.width + FOOD_CULL_MARGIN;
        const top = view.y - FOOD_CULL_MARGIN;
        const bottom = view.y + view.height + FOOD_CULL_MARGIN;


        for (const food of this.getChildren() as Food[]) {
            const inView = food.active && food.x >= left && food.x <= right && food.y >= top && food.y <= bottom;

            // El culling solo afecta al render: la física sigue activa para actores fuera de cámara.
            food.setVisible(inView);
        }
    }
}